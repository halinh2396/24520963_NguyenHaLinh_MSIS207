# TASK DECOMPOSITION — UIT-S3T Lab 6 (Waves 0–9, Up to Exercise 3.2)

**Student:** Nguyễn Hà Linh — MSSV: `24520963`  
**Course:** MSIS207 — Phát triển ứng dụng web (UIT - VNUHCM)  
**Repository:** `https://github.com/halinh2396/24520963_NguyenHaLinh_MSIS207`  
**Project Directory:** `lab06-media-agentic/`

---

## 1. Scope & Objective
Implement Lab 6 from **Wave 0** through **Exercise 2.1** (including **Sprints 1–2**), embedding misleading AI prompt traps in `AI_FAILURE_AUDIT.md`, enforcing TypeScript Strict Mode + Zod v4 runtime contracts, Signed Direct Media Uploads (replacing GridFS/local/Heroku), and Custom MCP Server v2 (`@modelcontextprotocol/server`).

---

## 2. Subtask Breakdown & Atomic Commit Plan

### Wave 0 — Project Setup, Governance & Audit Baseline
- **Subtask 0.1:** Initialize `package.json`, `tsconfig.json` (strict), `vite.config.ts`, `eslint.config.js`, `.gitignore`, `.env.example`.
- **Subtask 0.2:** Author `AGENTS.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` (with initial AI prompt traps documented).
- **Commit:** `chore(lab6): scaffold strict TS workspace, AGENTS.md and task decomposition`

### Wave 1 — Exercise 0.1 & 0.2: React 19 `createRoot`, TS Strict, Auth Hygiene & Delta Feed
- **Subtask 1.1 (Ex 0.1):** Create `src/main.tsx` using React 19 `createRoot`, `src/types/post.ts` with strict Zod v4 `PostSchema` & `StorySchema`, `src/lib/firebase.ts` (v10+ Modular SDK), and accessible `<AuthDialog />` using native `<dialog>` + `useId()` + `onSubmit`.
- **Subtask 1.2 (Ex 0.2):** Create `src/hooks/useSocialFeed.ts` (`usePusherDelta`) with `_id` deduplication, `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()`.
- **Commit:** `feat(ex0.1-0.2): add React 19 createRoot, Zod v4 schemas, Firebase modular auth and delta feed hook`

### Wave 2 — Sprint 1: `#JusticeForHimassTanVuu` Social Evidence Feed UI
- **Subtask 2.1:** Build `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />`, and `<EvidencePostCard />` with WCAG 2.2 AA (`<button>`, `aria-pressed`, `aria-label`, `44x44px` touch targets, stable `key={post._id}`).
- **Subtask 2.2:** Personalize workspace banner & evidence metadata for **Nguyễn Hà Linh (`24520963`)** and wire `src/App.tsx` + `src/styles/app.css`.
- **Commit:** `feat(sprint1): build WCAG 2.2 AA social evidence feed with StoriesStrip and PostStream`

### Wave 3 — Exercise 1.1 & 1.2 + Sprint 2: Signed Direct Media Upload & Express 5 Security
- **Subtask 3.1 (Ex 1.1–1.2):** Create Mongoose 8 `server/models/Post.ts` (`timestamps: true`, compound `{ createdAt: -1 }`), `server/middleware/auth.ts` (Firebase Bearer token guard -> `401`), and `server/middleware/magicBytes.ts` (`multer >= 2.3.0` + hex magic-byte sniffing).
- **Subtask 3.2 (Sprint 2):** Implement `server/routes/media.ts` (`POST /api/v2/media/sign` with Zod validation, `expiresIn: 120`, R2/S3 Presigner + local dev fallback) & `server/routes/posts.ts` (`GET/POST /api/v2/posts` Express 5 native async), plus `src/components/MediaUpload.tsx` (native `FormData`/`File` PUT with progress bar).
- **Commit:** `feat(ex1.1-sprint2): implement Express 5 presigned R2/S3 media signing, Multer 2.5 magic-byte guard and MediaUpload`

### Wave 4 — Exercise 2.1: Custom MCP Server v2 (`@modelcontextprotocol/server`)
- **Subtask 4.1:** Build `packages/mcp-audit-server/src/index.ts` using `@modelcontextprotocol/server` v2 (`server.registerTool()`), `zod` v4 schemas, `StdioServerTransport` (`stderr`-only logging via `console.error`), and `{ isError: true }` error frames.
- **Subtask 4.2:** Add `packages/mcp-audit-server/src/httpGuard.ts` for Streamable HTTP `127.0.0.1` binding and `Origin` header validation (HTTP `403` on mismatch).
- **Commit:** `feat(ex2.1): build Custom MCP Server v2 with registerTool, stderr stdio isolation and Origin 403 guard`

### Wave 5 — Verification, Vitest Unit Tests & Final Audit
- **Subtask 5.1:** Add Vitest unit & contract tests in `tests/lab6.test.ts` covering Zod schemas, magic-byte validation, `useSocialFeed` deduplication logic, MCP `isError: true` frames, and HTTP `403` Origin guard.
- **Subtask 5.2:** Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, update `AI_FAILURE_AUDIT.md` & `TASK_DECOMPOSITION.md` with verification results.
- **Commit:** `test(lab6): add Vitest contracts and finalize AI_FAILURE_AUDIT.md up to Ex 2.1`

### Wave 6 — Exercise 2.2: Bounded `ToolLoopAgent` & Approval Gate
- **Subtask 6.1:** Update `TASK_DECOMPOSITION.md` to plan Waves 6–9 (Ex 2.2, Sprint 3, Ex 3.1, and Ex 3.2).
- **Subtask 6.2:** Create `agent/qaAgent.ts` with a bounded `ToolLoopAgent` (`stopWhen: isStepCount(20)` and `toolApproval: { applyPatch: 'user-approval' }`) and typed tool wrappers for `check_env_leaks`, `audit_wcag_buttons`, and gated `applyPatch` (no `maxSteps`, no unapproved file writes).
- **Subtask 6.3:** Add unit tests in `tests/lab6.test.ts` for `stopWhen` step bounds and the `toolApproval` gate.
- **Commit:** `feat(ex2.2): add bounded ToolLoopAgent with stopWhen and user-approval gate`

### Wave 7 — Sprint 3: Evidence QA Agent Workflow & UI Integration
- **Subtask 7.1:** Connect the QA agent loop to scan `src/` and `server/` for secret leaks and WCAG button issues.
- **Subtask 7.2:** Display audit findings and pending patch proposals in the UI with explicit user-approval controls.
- **Commit:** `feat(sprint3): integrate QA agent audit findings and approval flow`

### Wave 8 — Exercise 3.1: W3C WebMCP Browser Tool Registration
- **Subtask 8.1:** Register browser tools on `navigator.modelContext.registerTool` with Zod v4 schemas for evidence search and audit inspection.
- **Subtask 8.2:** Add unit tests for WebMCP tool registration and input validation.
- **Commit:** `feat(ex3.1): register WebMCP tools with Zod schemas`

### Wave 9 — Exercise 3.2: HITL Consent Gate, `llms.txt` & Final Audit
- **Subtask 9.1:** Add a Human-in-the-Loop (HITL) consent dialog for WebMCP actions and publish `public/llms.txt`.
- **Subtask 9.2:** Run full verification (`typecheck`, `lint`, `test`, `build`) and finalize `AI_FAILURE_AUDIT.md`.
- **Commit:** `feat(ex3.2): add HITL WebMCP consent gate, llms.txt and final audit`
