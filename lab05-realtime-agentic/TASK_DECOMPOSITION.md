# TASK DECOMPOSITION — UIT-S3T Lab 5: Exercises & Homeworks 1–3

**Student:** Nguyen Ha Linh — Student ID: `24520963` — Email: `24520963@gm.uit.edu.vn`  
**Course:** UIT MSIS207 — Phát triển ứng dụng web (UIT - VNUHCM)  
**Repository:** `https://github.com/halinh2396/24520963_NguyenHaLinh_MSIS207`  
**Project Directory:** `lab05-realtime-agentic/`

---

## 1. Overview
Complete implementation of **Lab 5 Exercises (0.1–3.2)** and **Lab 5 Homeworks (HW 1, HW 2, HW 3)** personalized for **Nguyễn Hà Linh (24520963)**.

---

## 2. Homework 1–3 Subtask Breakdown & Atomic Commit Plan

### Wave 0 — Homework Decomposition & Audit Setup
- Update `TASK_DECOMPOSITION.md` and `AI_FAILURE_AUDIT.md` with Homework 1–3 subtasks and misleading AI prompt traps (non-idempotent `$inc` without `E11000` unique index, unguarded `draftCommunityAppeal` mutation).
- **Commit:** `docs(hw): update TASK_DECOMPOSITION.md and AI_FAILURE_AUDIT.md for Homework 1-3`

### Homework 1 — `#JusticeForHimassTanVuu` Telemetry Reels Platform
- Create `src/components/RecoilTelemetryHud.jsx` displaying `fps`, `verticalRecoilDeg`, `syncOffsetMs`, `regionalVariance` (`useMemo`), and `NOMINAL` / `MARGINAL` / `DESYNC` badges.
- Integrate `RecoilTelemetryHud` into `ReelCard.jsx` and add stage filter + `AbortController` fetch in `App.jsx` / `EvidenceGrid.jsx`.
- Create `server/models/AppealSignature.js` with compound unique index `{ reelId: 1, voterHash: 1 }`.
- Add idempotent `POST /api/v2/reels/:id/signatures` in `server/routes/reels.js` using SHA-256 `voterHash`, atomic `$inc`, and HTTP `409 Conflict` on `E11000` duplicate signatures.
- **Commit:** `feat(hw1): add RecoilTelemetryHud and idempotent AppealSignature endpoint`

### Homework 2 — Agentic WebMCP Evidence & Chat Copilot
- Create `src/hooks/useWebMcpCopilot.js` registering the 3 typed W3C WebMCP tools:
  1. `queryEvidenceTelemetry` (`readOnlyHint: true`)
  2. `compareBanTimeline` (`readOnlyHint: true`)
  3. `draftCommunityAppeal` (`readOnlyHint: false` + strict schema check + `client.requestUserInteraction()` consent gate)
- Cleanly `unregisterTool()` all 3 tools on unmount.
- Update `public/llms.txt` and `src/components/WebMcpPanel.jsx` to expose & test all 3 tools.
- **Commit:** `feat(hw2): register 3 WebMCP tools and update llms.txt`

### Homework 3 — Multi-Room Real-Time Chat & Deploy Verification
- Verify dual rooms (`appeal-hub` & `hen-ho`), leak-free `useRealtimeRoom` (`1 Active Socket` across 20+ messages), Firebase v10+ Modular SDK, and `verifyFirebaseToken` HTTP `401` guard on unauthenticated `POST /api/v2/chat`.
- Verify `@container` 600px adaptive drawer and WCAG 2.2 AA (`>= 44x44px` targets, `>= 4.5:1` contrast).
- **Commit:** `feat(hw3): finalize multi-room chat verification and lint/build`

### Final Verification & Audit Sign-off
- Run `npm run lint`, `npm run build`, live API tests (`409` idempotency, `401` auth guard), and browser QA screenshots.
- **Commit:** `docs(audit): finalize Homework 1-3 verification status`

---

## 3. Completion Status
- [x] Exercises 0.1–3.2 implemented & verified
- [x] Homework 1: `RecoilTelemetryHud` + `AppealSignature` idempotent `$inc` (Verified: `201 -> 409 Conflict` on duplicate, count stayed 413)
- [x] Homework 2: 3 WebMCP Tools (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`) + `llms.txt` (Verified: HITL consent modal -> `APPROVED_AND_STAGED`)
- [x] Homework 3: Dual-Room Chat, `verifyFirebaseToken` 401 guard, 1 Active Socket & 375px WCAG 2.2 AA (Verified: `401` on unauth chat, dual rooms switched cleanly)
- [x] Final Lint, Build & Live Evidence Screenshots (0 ESLint errors, 0 console errors)
