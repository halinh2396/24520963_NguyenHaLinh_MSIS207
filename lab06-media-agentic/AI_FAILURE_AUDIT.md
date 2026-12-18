# AI FAILURE AUDIT — UIT-S3T Lab 6 (`AI_FAILURE_AUDIT.md`)

**Student:** Nguyễn Hà Linh (`24520963`) — UIT-VNUHCM, MSIS207  
**Scope:** Exercises 0.1–2.1 & Sprints 1–2  
**Audit Protocol:** Document every misleading AI prompt trap & LLM hallucination encountered up to Exercise 2.1 using the 4-part post-mortem: *(1) Prompt issued, (2) Faulty AI output, (3) Architectural root-cause, (4) Verified manual fix*.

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
