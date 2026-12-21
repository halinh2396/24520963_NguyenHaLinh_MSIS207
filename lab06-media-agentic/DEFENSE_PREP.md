# DEFENSE PREP — UIT-S3T Lab 6

**Student:** Nguyễn Hà Linh — MSSV: `24520963`  
**University:** UIT-VNUHCM — Course: `MSIS207`  
**Project:** `lab06-media-agentic/` (`#JusticeForHimassTanVuu`)

---

## Phase 1 — Closed-Book Security Scoping
1. **Why GridFS (`gridfs-stream`) was removed:**
   - `gridfs-stream` is sunset and breaks on MongoDB Driver v6+.
   - Storing binary chunks inside MongoDB bloats database RAM, slows backups, and cannot use Edge CDN caching.
2. **How Presigned Direct Upload + `multer >= 2.3.0` + Magic Bytes work:**
   - **Step 1 (Sign):** The client sends `{ mimeType, size }` to `POST /api/v2/media/sign` with a Firebase Bearer token (`401` if missing). Zod v4 checks MIME (`image/jpeg`, `image/png`, `image/webp`) and size (`<= 5 MB`). The server returns a short-lived S3/R2 presigned PUT URL (`expiresIn: 120`, `<= 300s`).
   - **Step 2 (Direct PUT):** The browser uploads the native `File` directly to object storage without exposing storage secrets.
   - **Step 3 (Fallback Guard):** On the local fallback upload route, `multer` `2.5.0` (mitigating `GHSA-qvfw-j98x-7q72` DoS) buffers in memory and `server/middleware/magicBytes.ts` inspects the raw hex header (`FF D8 FF`, `89 50 4E 47`, `RIFF....WEBP`) so spoofed `.exe` files (`MZ`) are rejected.

---

## Phase 2 & 3 — Verifying AI Patches & Defending Atomic Commits
- **Verifying AI Patches:** Never trust AI output blindly. Every change must pass the 4 quality gates (`npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` / `npx playwright test`), avoid forbidden patterns in `AGENTS.md`, and keep agent mutations behind `toolApproval: { applyPatch: 'user-approval' }`.
- **Defending Atomic Commits:** Each wave has one focused commit (`Wave 0` through `Wave 9`):
  - `51613f7` (Wave 0): Strict TS scaffold & governance docs
  - `a901d43` (Wave 1): React 19 `createRoot`, Zod v4, Firebase modular auth, Pusher delta hook
  - `3764d8b` (Wave 2): WCAG 2.2 AA `#JusticeForHimassTanVuu` UI
  - `38943bc` (Wave 3): Express 5 presigned upload, Multer `2.5.0`, magic-byte guard
  - `3ea33f8` (Wave 4): Custom MCP Server v2 (`registerTool`, `stderr`-only logs, HTTP `403` Origin guard)
  - `5a3b41d` (Wave 5): Vitest contract tests up to Ex 2.1
  - `5eb3eb4` (Wave 6): Bounded `ToolLoopAgent` (`stopWhen: isStepCount(20)`) + approval gate
  - `d681340` (Wave 7): Intentional defect detection tests for MCP v2 audit tools
  - `4358dce` (Wave 8): GitHub Actions 4-gate CI, Playwright E2E, and `fetch` 401/500/`AbortController` tests

---

## Short Answers to Challenges A–D

### Challenge A — Multer CVE (`GHSA-qvfw-j98x-7q72`)
- `multer < 2.3.0` has a multipart parser denial-of-service vulnerability when handling malformed requests. We upgraded to `multer` `2.5.0` and added `validateImageMagicBytes` in `server/middleware/magicBytes.ts` so file type is verified by binary signature, not file extension.

### Challenge B — Pusher Delta Race Condition & Duplicates
- Refetching all `/posts` on every Pusher event wastes bandwidth and can overwrite optimistic UI state. In `src/hooks/useSocialFeed.ts`, `mergeDeltaPost` validates incoming data with `PostSchema.safeParse`, deduplicates by `_id`, and cleans up with `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()`.

### Challenge C — MCP v2 `structuredContent` & `stdio` Safety
- Legacy MCP v1 `server.tool()` lacks the `2026-07-28` spec. In `packages/mcp-audit-server/src/index.ts`, we use `@modelcontextprotocol/server` v2 `server.registerTool()` with Zod v4 `inputSchema` and `outputSchema`, return `structuredContent` (or `{ isError: true }` on failures), and log only via `console.error()` (`stderr`) so `stdout` JSON-RPC frames never break.

### Challenge D — 90-Second PR Audit Checklist
1. Check `git diff` for forbidden patterns (`any`, `@ts-ignore`, `ReactDOM.render`, `gridfs-stream`, `*.herokuapp.com`, `console.log` in MCP stdio, plaintext secrets).
2. Confirm `AGENTS.md` bounds (`expiresIn <= 300`, `stopWhen: isStepCount(20)`, `toolApproval` gate, `Origin` `403` guard).
3. Verify all 4 CI gates pass (`typecheck`, `lint`, `test`, Playwright E2E / `build`).
