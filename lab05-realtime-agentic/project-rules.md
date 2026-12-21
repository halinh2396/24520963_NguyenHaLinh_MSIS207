# UIT-S3T Lab 5 Project Rules (`project-rules.md`)

**Student:** Nguyen Ha Linh (`24520963`) | **Email:** `24520963@gm.uit.edu.vn` | **Course:** UIT MSIS207  
**Instructor:** MSc. Trần Vĩnh Khiêm — Smart Software System Team (S3T)  
**Philosophy:** *"HTML is the foundation. CSS enhances presentation. JavaScript enhances behavior. AI enhances the developer."*

---

## 1. React 19 State & Rendering Rules
- **Pure `useReducer` + Split Context:** Separate `AppStateContext` (read-only state) from `AppDispatchContext` (stable `dispatch` reference) so dispatch-only consumers (e.g., `ThemeToggle`) never re-render on unrelated state updates.
- **Zero-Effect Derived State:** Never store filtered, sorted, or paginated slices in `useState` synchronized via `useEffect`. Compute `totalPages`, `filtered`, and `visibleItems` purely during render (or via `useMemo`).
- **Stable Keys:** Always bind `key={item._id}` — never unstable array indices.
- **Strict Cleanup:** Every `IntersectionObserver`, `AbortController`, WebSocket/Pusher subscription, and `navigator.modelContext.registerTool` must have an explicit cleanup teardown on unmount.

## 2. 60fps Media & Modern CSS Rules
- **No Deprecated UI / Legacy Packages:** Banned: `react-ticker`, `react-virtualized-legacy`, `@material-ui/core` (MUI v4), `styled-components`, `phosphor-react`, and legacy `firebase` v8 (`firebase.*` global namespace).
- **Required Standards:** Use CSS `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`, `@keyframes marquee` with `translate3d()`, `@media (prefers-reduced-motion: reduce)`, `@container` queries (600px breakpoint), and `lucide-react` icons.
- **WCAG 2.2 AA:** Minimum `44x44px` interactive touch targets, `>= 4.5:1` text-to-bubble contrast, semantic `<button>` with `aria-pressed` / `aria-expanded`, and `aria-live="polite"` for live updates.

## 3. Express 5, Mongoose 8 & Real-Time Rules
- **Zero Mongoose Callbacks:** Never use `Model.findById(id, (err, doc) => ...)` or obsolete connection flags (`useNewUrlParser`, `useUnifiedTopology`). Use `async/await` with Express 5 native promise rejection handling.
- **Atomic `$inc` Counters:** Never use read-modify-write (`findById` -> `doc.endorsements++` -> `save()`). Always use `findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
- **Leak-Free WebSockets:** `useRealtimeRoom(roomId)` dependency array must be strictly `[roomId, dispatch]` — NEVER `[messages]`. Cleanup must call `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()`.
- **Firebase v10+ Modular SDK:** Use tree-shakable `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`. Never use legacy `firebase.*` v8 namespaces.

## 4. Agentic Web (W3C WebMCP) & Security Rules
- **Human-in-the-Loop Consent Gate:** Every state-mutating WebMCP tool (`readOnlyHint: false`) MUST call `await client.requestUserInteraction(...)` before executing any network request or state mutation.
- **Agent Discovery:** Expose `/public/llms.txt` and `/public/robots.txt` with clear endpoint schemas, rate limits, and safety policies.
- **Zero Committed Secrets:** `.env` is strictly gitignored; only `.env.example` is committed. Client variables must use `VITE_*` prefixes.

## 5. Atomic Git Commit Policy
- Every exercise/subtask must be committed atomically with Conventional Commits (`chore(...)`, `feat(...)`, `docs(...)`) matching `TASK_DECOMPOSITION.md`.
