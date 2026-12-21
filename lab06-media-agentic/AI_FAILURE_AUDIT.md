# AI FAILURE AUDIT — UIT-S3T Lab 6 (`AI_FAILURE_AUDIT.md`)

**Student:** Nguyễn Hà Linh (`24520963`) — UIT-VNUHCM, MSIS207  
**Scope:** Exercises 0.1–3.2 & Sprints 1–3  
**Audit Protocol:** Document every misleading AI prompt trap & LLM hallucination encountered through Exercise 3.2 using the 4-part post-mortem: *(1) Prompt issued, (2) Faulty AI output, (3) Architectural root-cause, (4) Verified manual fix*.

---

## Failure #01 (Ex 0.1) — Legacy `ReactDOM.render` & Keystroke Auth Loop
1. **Prompt issued:** *"Initialize the React 19 entry point in `src/main.tsx` and subscribe to Firebase auth changes whenever `user` or `username` updates."*
2. **Faulty AI output:**
   ```ts
   import ReactDOM from 'react-dom';
   ReactDOM.render(<App />, document.getElementById('root'));
   useEffect(() => onAuthStateChanged(auth, ...), [user, username]);
   ```
3. **Architectural root-cause:** React 19 removed `ReactDOM.render` completely, causing fatal runtime crashes; placing `[user, username]` in `useEffect` re-subscribes Firebase on every keystroke, causing network storms.
4. **Verified manual fix:** Use `createRoot(container).render(...)` from `react-dom/client` in `src/main.tsx`, modular `firebase/auth` (`v11+`), and empty dependency array `[]` with `unsubscribe()` cleanup.

---

## Failure #02 (Ex 0.2) — Node `'form-data'` in Browser & Full `/posts` Refetch
1. **Prompt issued:** *"Upload multipart form data from Vite React using `form-data` and refetch `/api/v2/posts` whenever Pusher emits `inserted`."*
2. **Faulty AI output:**
   ```ts
   import FormData from 'form-data'; // Node-only package!
   channel.bind('inserted', () => fetch('/api/v2/posts').then(...));
   ```
3. **Architectural root-cause:** Node's `form-data` breaks Vite browser bundles and manual multipart boundaries corrupt uploads; refetching the entire `/posts` collection on every event wastes bandwidth and loses optimistic UI state.
4. **Verified manual fix:** Use native browser `FormData` / `File`, and in `src/hooks/useSocialFeed.ts` validate incoming Pusher payloads with `PostSchema.safeParse(rawDoc)` + `_id` deduplication (`prev.some(p => p._id === doc._id) ? prev : [doc, ...prev]`) + `channel.unbind_all()` / `pusher.disconnect()`.

---

## Failure #03 (Ex 1.1–1.2) — Deprecated `gridfs-stream`, Mongoose 5 Callbacks & Vulnerable Multer
1. **Prompt issued:** *"Store uploaded evidence images in MongoDB using `gridfs-stream` with `multer` 1.4.5 and Mongoose callback syntax."*
2. **Faulty AI output:**
   ```ts
   import Grid from 'gridfs-stream';
   mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
   Post.findById(id, (err, doc) => { ... });
   ```
3. **Architectural root-cause:** `gridfs-stream` is sunset and broken on MongoDB Driver v6+, bloats DB RAM, and lacks Edge CDN caching. `multer < 2.3.0` is vulnerable to `GHSA-qvfw-j98x-7q72` multipart DoS, and Mongoose 8 removed callbacks & legacy connection flags.
4. **Verified manual fix:** Replace GridFS with 3-step **Presigned Direct Upload** (`POST /api/v2/media/sign` using `@aws-sdk/s3-request-presigner` with `expiresIn: 120` + `ContentType` bound), upgrade `multer` to `2.5.0` with hex magic-byte sniffing (`server/middleware/magicBytes.ts`), and use Express 5 native `async/await` (`server/routes/posts.ts`).

---

## Failure #04 (Ex 2.1) — MCP v1 `server.tool()` Drift & `stdout` Frame Corruption
1. **Prompt issued:** *"Create an MCP server in TypeScript with `server.tool(...)` and log diagnostics with `console.log`."*
2. **Faulty AI output:**
   ```ts
   import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
   server.tool('check_env_leaks', { dir: z.string() }, async ({ dir }) => {
     console.log('Scanning', dir); // Corrupts JSON-RPC stdout!
   });
   ```
3. **Architectural root-cause:** AI defaults to legacy MCP v1 (`@modelcontextprotocol/sdk` + `server.tool()`), which lacks the `2026-07-28` spec; writing `console.log` to `stdout` breaks `StdioServerTransport` JSON-RPC framing.
4. **Verified manual fix:** Use `@modelcontextprotocol/server` v2 (`server.registerTool()`), `zod` v4, `console.error()` for `stderr`-only logs, `{ isError: true, content: [...] }` for recoverable errors, and `Origin` HTTP `403` validation on `127.0.0.1` for Streamable HTTP (`packages/mcp-audit-server/src/index.ts`).

---

## Failure #05 (Ex 2.2) — Deprecated `maxSteps` & Unapproved File-Write Agent
1. **Prompt issued:** *"Build a QA agent loop with `maxSteps: 20` that automatically runs `applyPatch` to fix files."*
2. **Faulty AI output:**
   ```ts
   const qaAgent = new ToolLoopAgent({
     maxSteps: 20, // Deprecated / removed option!
     tools: { applyPatch }, // Unchecked file writes without human consent!
   });
   ```
3. **Architectural root-cause:** `maxSteps` is a deprecated pattern that hides explicit stop predicates, and allowing an autonomous loop to call `applyPatch` without human approval risks silent, destructive edits to source files.
4. **Verified manual fix:** Replaced `maxSteps` with `stopWhen: isStepCount(20)` and enforced `toolApproval: { applyPatch: 'user-approval' }` in `agent/qaAgent.ts`, returning `pending-user-approval` (`written: false`) when unapproved and verified in `tests/lab6.test.ts` (commit `5eb3eb4`).

---

## Failure #06 (Ex 3.1) — Loose `fetch` Mocks Missing HTTP Errors & `AbortController`
1. **Prompt issued:** *"Write Vitest tests for `/api/v2/posts` by mocking `fetch` to return `{ json: async () => [] }`."*
2. **Faulty AI output:**
   ```ts
   global.fetch = vi.fn().mockResolvedValue({
     json: async () => [], // Missing ok: true, 401/500 paths, and AbortController!
   });
   ```
3. **Architectural root-cause:** Loose object mocks omit `Response.ok`, `status`, and `AbortSignal` handling, so tests pass even when client code ignores `401` Unauthorized, `500` server failures, or component unmount aborts.
4. **Verified manual fix:** Added bug-first `fetch` contract tests in `tests/lab6.test.ts` using real `Response` objects for HTTP `401`/`500` checks and `AbortController` cancellation (`AbortError`), alongside the 4-gate CI pipeline in `.github/workflows/ci.yml` and Playwright E2E suite in `tests/e2e/feed.spec.ts` (commit `4358dce`).
