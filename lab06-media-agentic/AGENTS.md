# AGENTS.md — Linux Foundation AAIF Standard Configuration

**Student:** Nguyễn Hà Linh (`24520963`) — UIT-VNUHCM, MSIS207  
**Scope:** Lab 6 (Exercises 0.1–2.1 & Sprints 1–2)

## Approved Technology Stack
- **Frontend:** React 19 (`createRoot`), TypeScript Strict Mode (`noExplicitAny`, `noUncheckedIndexedAccess`), Zod v4 runtime validation, Firebase v10+ Modular SDK, native browser `FormData`
- **Backend:** Express 5 (native `async/await` error propagation), Mongoose 8 (`timestamps: true`, compound `{ createdAt: -1 }`), Cloudflare R2 / AWS S3 Presigner (`expiresIn <= 300`), `multer >= 2.3.0` (`GHSA-qvfw-j98x-7q72` mitigated + magic-byte validation)
- **Agent / MCP (Ex 2.1):** `@modelcontextprotocol/server` v2 (Spec `2026-07-28`) + `zod` v4 + `server.registerTool()` (`StdioServerTransport` with `stderr`-only logs, Streamable HTTP with `127.0.0.1` + `Origin` HTTP `403` guard)

## Mandatory Verification Pipeline
1. Run `npm run typecheck` (`tsc --noEmit`) with 0 errors
2. Run `npm run lint` (ESLint) with 0 errors
3. Run `npm run test` (Vitest unit & contract tests)
4. Run `npm run build` (Vite production bundle)

## Strictly Forbidden Patterns
- **DO NOT** import `gridfs-stream`, `multer-gridfs-storage`, or Node-only `'form-data'` in browser code
- **DO NOT** invoke legacy `ReactDOM.render` or use `any` / `@ts-ignore`
- **DO NOT** use Firebase v8 namespaced SDK (`firebase.auth()`) or `useEffect` depending on `[user, username]`
- **DO NOT** use Mongoose 5 error-first callbacks or `{ useNewUrlParser, useUnifiedTopology }`
- **DO NOT** use deprecated MCP v1 `server.tool()` or write logs to `stdout` (`console.log`) in stdio MCP servers
- **DO NOT** commit plaintext secrets, private keys, or dead `*.herokuapp.com` URLs
