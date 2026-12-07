# TASK DECOMPOSITION — UIT-S3T Lab 5: Real-Time & Agentic Web

**Student:** Nguyễn Hà Linh — MSSV: `24520963`  
**Course:** MSIS207 — Phát triển ứng dụng web (UIT - VNUHCM)  
**Repository:** `https://github.com/halinh2396/24520963_NguyenHaLinh_MSIS207`  
**Project Directory:** `lab05-realtime-agentic/`

---

## 1. Overview
Full implementation of all **Lab 5 Exercises (0.1, 0.2, 1.1, 1.2, 2.1, 2.2, 3.1, 3.2)** personalized for **Nguyễn Hà Linh (24520963)** on top of the `#JusticeForHimassTanVuu` Evidence Telemetry & Multi-Room Chat platform.

---

## 2. Subtask Breakdown & Atomic Commit Plan

### Phase 0 — Governance, Rules & Audit Scaffolding
- Initialize `lab05-realtime-agentic/` with `package.json`, `vite.config.js`, `eslint.config.js`, `.gitignore`, `.env.example`.
- Author `project-rules.md`, `TASK_DECOMPOSITION.md`, and initial `AI_FAILURE_AUDIT.md` (containing adversarial/misleading AI prompts & expected failure modes).
- **Commit:** `chore(lab05): scaffold project, env.example, rules & task decomposition`

### Exercise 0.1 — Pure `useReducer` & Split Context
- Implement `src/context/appReducer.js` (pure reducer, zero side-effects).
- Implement `src/context/AppProvider.jsx` splitting `AppStateContext` and `AppDispatchContext`, plus `useEffect([state.theme])` syncing `document.documentElement.dataset.theme`.
- Fix legacy React 3 & 6 bugs (`class=` -> `className=`, inverted `dataset.theme` toggle).
- Add `src/components/ThemeToggle.jsx` consuming only `AppDispatchContext` / theme slice with render-count badge to prove zero re-renders on page shift.
- **Commit:** `feat(ex0.1): implement pure appReducer and split AppProvider context`

### Exercise 0.2 — Zero-Effect Derived Pagination & `@container` Queries
- Implement `src/components/EvidenceGrid.jsx` and `src/components/EvidenceCard.jsx` calculating `filtered`, `totalPages`, and `visibleItems` purely via `useMemo` during render (zero secondary `useEffect`).
- Bind stable `key={clip._id}`.
- Implement `src/styles/EvidenceGrid.css` with `100dvh`, CSS `@container` queries (600px adaptive breakpoint), and `>= 44x44px` touch targets.
- **Commit:** `feat(ex0.2): add zero-effect derived EvidenceGrid and container queries`

### Exercise 1.1 — 60fps Vertical Reels & `IntersectionObserver`
- Implement `src/components/ReelCard.jsx` and `src/components/ReelsFeed.jsx` with `IntersectionObserver({ threshold: 0.75 })`, `videoRef.current?.play().catch(...)`, offscreen `pause()`, and `observer.disconnect()` teardown.
- Implement `src/styles/Reels.css` with `height: 100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`, GPU-accelerated `@keyframes marquee` (`translate3d`), and `@media (prefers-reduced-motion: reduce)`.
- Use semantic `<button aria-pressed={isPlaying}>` and `lucide-react` icons (zero `react-ticker` or MUI v4).
- **Commit:** `feat(ex1.1): build 60fps Vertical Reels with IntersectionObserver and CSS marquee`

### Exercise 1.2 — Express 5 & Mongoose 8 Atomic `$inc`
- Implement `server/models/EvidenceReel.js` with `endorsements: { type: Number, default: 0, min: 0 }`, `fps`, `verticalRecoilDeg`, `{ timestamps: true }`, and compound index.
- Implement `server/routes/reels.js` with Express 5 async `PATCH /api/v2/reels/:id/endorse` using atomic `findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` (plus in-memory atomic fallback for local offline verification).
- Wire `ReelCard.jsx` Endorse button to `PATCH /api/v2/reels/:id/endorse`.
- **Commit:** `feat(ex1.2): add Express 5 and Mongoose 8 atomic $inc endorse endpoint`

### Exercise 2.1 — Leak-Free WebSocket & Firebase v10+ Modular SDK
- Implement `src/hooks/useRealtimeRoom.js` with strict `[roomId, dispatch]` dependency array (never `[messages]`) and explicit `channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()` cleanup, sourcing `import.meta.env.VITE_PUSHER_KEY` & `VITE_PUSHER_CLUSTER`.
- Implement `src/lib/firebase.js` using Firebase v10+ Modular SDK (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`) — zero v8 namespaces.
- **Commit:** `feat(ex2.1): implement leak-free useRealtimeRoom hook and Firebase v10+ modular SDK`

### Exercise 2.2 — MongoDB Change Streams & Token-Verified API
- Implement `server/models/Message.js` (`roomId`, `senderUid`, `senderName`, `role`, `text`, `timestamps: true`).
- Implement `server/changeStream.js` watching `Message.watch([{ $match: { operationType: 'insert' } }])` and broadcasting `_id`, `text`, `senderName`, `createdAt` via `pusher.trigger(...)` with error recovery.
- Implement `server/middleware/verifyFirebaseToken.js` (Express 5 Bearer token guard returning HTTP 401 on missing/invalid token) and `server/routes/chat.js` + `server/server.js`.
- **Commit:** `feat(ex2.2): add MongoDB Change Streams, Message schema and verifyFirebaseToken`

### Exercise 3.1 — W3C WebMCP Read-Only Tool (`navigator.modelContext`)
- Implement `src/hooks/useEvidenceMcp.js` registering `searchEvidenceClips` (`readOnlyHint: true`) on `navigator.modelContext.registerTool()` with `unregisterTool('searchEvidenceClips')` on unmount and `'modelContext' in navigator` guard.
- **Commit:** `feat(ex3.1): expose searchEvidenceClips via W3C WebMCP registerTool`

### Exercise 3.2 — Human-in-the-Loop Consent, `llms.txt` & Modern React 19 Polish
- Implement `src/hooks/useWebMcpChatTools.js` registering `sendSupportMessage` (`readOnlyHint: false`) with mandatory `await client.requestUserInteraction(...)` consent gate and `unregisterTool()` teardown.
- Add `public/llms.txt` and `public/robots.txt` (personalized with Nguyễn Hà Linh — 24520963).
- Implement `src/components/ChatWorkspace.jsx`, `src/styles/ChatWorkspace.css` (`@container` 600px drawer, `aria-expanded`, `aria-live="polite"`, `44x44px` targets, `>= 4.5:1` contrast), and interactive WebMCP Consent Modal & Simulator in `src/App.jsx`.
- **Commit:** `feat(ex3.2): add HITL WebMCP consent gate, llms.txt and WCAG 2.2 AA ChatWorkspace`

### Phase 4 — Final Verification, Audit & Evidence
- Run `npm run lint` and `npm run build` (0 errors).
- Verify live frontend + backend endpoints, WebMCP consent modal, atomic `$inc` endorsement, zero-effect pagination, and 375px responsive layout.
- Update `AI_FAILURE_AUDIT.md` and `TASK_DECOMPOSITION.md` with real verification results.
- **Commit:** `docs(audit): finalize AI_FAILURE_AUDIT.md and verification checklist`

---

## 3. Completion Status
- [x] Phase 0: Governance & scaffolding
- [x] Exercise 0.1: Pure `useReducer` & Split Context (Verified: `ThemeToggle` render count stayed constant across page shifts)
- [x] Exercise 0.2: Zero-Effect Derived Pagination & `@container` Queries (Verified: Page 1/2 derived via `useMemo`, 375x812 zero overflow)
- [x] Exercise 1.1: 60fps Vertical Reels & `IntersectionObserver` (Verified: `scroll-snap-type: y mandatory`, GPU `@keyframes marquee`, semantic buttons)
- [x] Exercise 1.2: Express 5 & Mongoose 8 Atomic `$inc` (Verified: `PATCH /api/v2/reels/:id/endorse` HTTP 200, count 505 -> 506)
- [x] Exercise 2.1: Leak-Free WebSocket & Firebase v10+ Modular SDK (Verified: `1 Active Socket` preserved across messages & room switches)
- [x] Exercise 2.2: MongoDB Change Streams & Token-Verified API (Verified: `POST /api/v2/chat` with `verifyFirebaseToken` guard)
- [x] Exercise 3.1: W3C WebMCP `searchEvidenceClips` (Verified: `readOnlyHint: true` returned 5 Himass clips)
- [x] Exercise 3.2: HITL Consent, `/public/llms.txt` & WCAG 2.2 AA UI (Verified: `requestUserInteraction` modal + `@container` 600px drawer at 375x812)
- [x] Final Lint, Build, Live Browser Verification & Evidence (0 ESLint errors, 0 console errors, 0 failed HTTP requests)
