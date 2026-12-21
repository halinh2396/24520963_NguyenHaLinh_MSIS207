import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { mergeDeltaPost } from '../src/hooks/useSocialFeed';
import { PostSchema } from '../src/types/post';
import { validateImageMagicBytes } from '../server/middleware/magicBytes';
import { SignRequestSchema } from '../server/routes/media';
import { validateStreamableHttpOrigin } from '../packages/mcp-audit-server/src/httpGuard';
import { auditWcagButtons, scanEnvLeaks } from '../packages/mcp-audit-server/src/scanner';
import { isStepCount, qaAgent, type AgentActionStep } from '../agent/qaAgent';

describe('Lab 6 (Ex 0.1 - 2.1) Production Contracts', () => {
  it('validates PostSchema and rejects malformed payloads', () => {
    const valid = PostSchema.safeParse({
      _id: 'post-1',
      authorUid: 'uit-24520963-nguyenhalinh',
      username: 'Nguyen Ha Linh (24520963)',
      caption: 'Signed R2 evidence dossier',
      mediaUrl: 'https://cdn.s3t-lab6.uit.edu.vn/evidence/1.png',
      createdAt: '2026-12-18T07:00:00.000Z',
    });
    expect(valid.success).toBe(true);

    const invalid = PostSchema.safeParse({
      _id: 'post-2',
      mediaUrl: 'not-a-url',
    });
    expect(invalid.success).toBe(false);
  });

  it('deduplicates incoming Pusher delta posts by _id', () => {
    const existing = {
      _id: 'post-101',
      authorUid: 'uit-24520963-nguyenhalinh',
      username: 'Nguyen Ha Linh',
      caption: 'Initial',
      mediaUrl: 'https://cdn.s3t-lab6.uit.edu.vn/a.png',
      createdAt: '2026-12-18T07:00:00.000Z',
      verifiedCount: 0,
    };

    const afterDup = mergeDeltaPost([existing], existing);
    expect(afterDup).toHaveLength(1);

    const next = { ...existing, _id: 'post-102' };
    const afterNew = mergeDeltaPost([existing], next);
    expect(afterNew).toHaveLength(2);
    expect(afterNew[0]?._id).toBe('post-102');
  });

  it('validates binary magic-byte signatures and rejects spoofed executables', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const spoofedExe = Buffer.from('MZ..........');

    expect(validateImageMagicBytes(jpegHeader)).toBe('image/jpeg');
    expect(validateImageMagicBytes(pngHeader)).toBe('image/png');
    expect(validateImageMagicBytes(spoofedExe)).toBeNull();
  });

  it('enforces 5MB and MIME bounds on SignRequestSchema', () => {
    expect(
      SignRequestSchema.safeParse({ mimeType: 'image/webp', size: 1024 * 1024 }).success,
    ).toBe(true);
    expect(
      SignRequestSchema.safeParse({ mimeType: 'application/x-msdownload', size: 1024 }).success,
    ).toBe(false);
    expect(
      SignRequestSchema.safeParse({ mimeType: 'image/png', size: 6 * 1024 * 1024 }).success,
    ).toBe(false);
  });

  it('enforces HTTP 403 Origin guard on Streamable HTTP MCP transport', () => {
    expect(validateStreamableHttpOrigin('http://127.0.0.1:5173').status).toBe(200);
    expect(validateStreamableHttpOrigin('https://evil-rebinding.example').status).toBe(403);
  });

  it('passes MCP v2 check_env_leaks and audit_wcag_buttons on lab06 src/', async () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const leaks = await scanEnvLeaks(srcDir);
    const wcagViolations = await auditWcagButtons(srcDir);
    expect(leaks).toEqual([]);
    expect(wcagViolations).toEqual([]);
  });

  it('configures qaAgent with stopWhen isStepCount(20) and applyPatch user-approval gate', async () => {
    expect(qaAgent.config.toolApproval.applyPatch).toBe('user-approval');
    expect(qaAgent.config.stopWhen({ stepCount: 19 })).toBe(false);
    expect(qaAgent.config.stopWhen({ stepCount: 20 })).toBe(true);
    expect(isStepCount(20)({ stepCount: 20 })).toBe(true);

    const blocked = await qaAgent.invokeTool('applyPatch', {
      filePath: 'src/App.tsx',
      summary: 'Propose label update',
      diffPreview: '- old\n+ new',
    });
    expect(blocked.blockedByApproval).toBe(true);
    expect(blocked.result).toMatchObject({
      status: 'pending-user-approval',
      written: false,
    });

    const srcDir = path.resolve(process.cwd(), 'src');
    const planned: AgentActionStep[] = Array.from({ length: 25 }, () => ({
      tool: 'check_env_leaks',
      input: { dir: srcDir },
    }));
    const runSummary = await qaAgent.run(planned);
    expect(runSummary.stepsExecuted).toBe(20);
    expect(runSummary.stoppedByBound).toBe(true);
  });

  it('detects planted secret/Heroku URL and clickable div defects via audit tools', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lab6-defect-'));
    try {
      await fs.writeFile(
        path.join(tempDir, 'leaks.ts'),
        [
          "const legacyApi = 'https://legacy-s3t-demo.herokuapp.com/upload';",
          "const R2_SECRET_ACCESS_KEY = 'planted_test_secret_value';",
          'export { legacyApi, R2_SECRET_ACCESS_KEY };',
        ].join('\n'),
        'utf8',
      );
      await fs.writeFile(
        path.join(tempDir, 'BadButton.tsx'),
        'export const BadButton = () => <div onClick={() => {}}>Submit</div>;\n',
        'utf8',
      );

      const leaks = await scanEnvLeaks(tempDir);
      const wcagViolations = await auditWcagButtons(tempDir);

      expect(leaks.map((f) => f.rule)).toEqual(
        expect.arrayContaining(['DEAD_HEROKU_URL', 'HARDCODED_SECRET_KEY']),
      );
      expect(wcagViolations.map((v) => v.rule)).toContain('NON_SEMANTIC_CLICKABLE_DIV');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('handles HTTP 401/500 fetch errors and AbortController cancellation', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 }),
      )
      .mockImplementationOnce((_input, init) => {
        const signal = init?.signal;
        return new Promise((_resolve, reject) => {
          if (signal?.aborted) {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
            return;
          }
          signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      });

    vi.stubGlobal('fetch', fetchMock);
    try {
      const res401 = await fetch('/api/v2/media/sign', { method: 'POST' });
      expect(res401.ok).toBe(false);
      expect(res401.status).toBe(401);

      const res500 = await fetch('/api/v2/posts');
      expect(res500.ok).toBe(false);
      expect(res500.status).toBe(500);

      const controller = new AbortController();
      const pending = fetch('/api/v2/posts', { signal: controller.signal });
      controller.abort();
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
