import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { auditWcagButtons, scanEnvLeaks } from './scanner';

/**
 * Exercise 2.1: Custom MCP Server v2 (MCP Spec 2026-07-28)
 * - Uses @modelcontextprotocol/server v2 + server.registerTool()
 * - Strictly logs diagnostics to stderr (console.error) to protect JSON-RPC stdout
 * - Returns { isError: true, content: [...] } on recoverable failures
 */
export function createAuditMcpServer(): McpServer {
  const server = new McpServer({
    name: 's3t-lab6-mcp-audit-server',
    version: '2.0.0',
  });

  server.registerTool(
    'check_env_leaks',
    {
      description:
        'Scans project source files for hardcoded secrets, dead Heroku URLs, deprecated GridFS imports, or ReactDOM.render.',
      inputSchema: z.object({
        dir: z.string().min(1),
      }),
      outputSchema: z.object({
        clean: z.boolean(),
        findingCount: z.number().int().nonnegative(),
        findings: z.array(
          z.object({
            file: z.string(),
            rule: z.string(),
            line: z.number().int().positive(),
          }),
        ),
      }),
    },
    async ({ dir }) => {
      console.error(`[MCP v2] check_env_leaks scanning directory: ${dir}`);
      try {
        const findings = await scanEnvLeaks(dir);
        const structuredContent = {
          clean: findings.length === 0,
          findingCount: findings.length,
          findings,
        };
        return {
          content: [
            {
              type: 'text',
              text:
                findings.length === 0
                  ? 'Clean: Zero leaked credentials or forbidden legacy patterns detected.'
                  : `Detected ${findings.length} violation(s): ${JSON.stringify(findings)}`,
            },
          ],
          structuredContent,
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown scan error';
        return {
          isError: true,
          content: [{ type: 'text', text: `Scan failed: ${message}` }],
        };
      }
    },
  );

  server.registerTool(
    'audit_wcag_buttons',
    {
      description:
        'Audits frontend JSX/TSX components to ensure interactive controls use semantic <button> instead of clickable <div>.',
      inputSchema: z.object({
        dir: z.string().min(1),
      }),
      outputSchema: z.object({
        compliant: z.boolean(),
        violationCount: z.number().int().nonnegative(),
        violations: z.array(
          z.object({
            file: z.string(),
            rule: z.string(),
            line: z.number().int().positive(),
          }),
        ),
      }),
    },
    async ({ dir }) => {
      console.error(`[MCP v2] audit_wcag_buttons scanning directory: ${dir}`);
      try {
        const violations = await auditWcagButtons(dir);
        const structuredContent = {
          compliant: violations.length === 0,
          violationCount: violations.length,
          violations,
        };
        return {
          content: [
            {
              type: 'text',
              text:
                violations.length === 0
                  ? 'WCAG Compliant: Zero clickable <div> anti-patterns found.'
                  : `Found ${violations.length} WCAG button violation(s).`,
            },
          ],
          structuredContent,
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown WCAG audit error';
        return {
          isError: true,
          content: [{ type: 'text', text: `WCAG audit failed: ${message}` }],
        };
      }
    },
  );

  return server;
}

async function main(): Promise<void> {
  const server = createAuditMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[MCP v2] s3t-lab6-mcp-audit-server connected via StdioServerTransport');
}

if (process.env.NODE_ENV !== 'test') {
  void main();
}
