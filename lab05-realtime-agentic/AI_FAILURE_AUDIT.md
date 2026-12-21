# AI FAILURE AUDIT — UIT-S3T Lab 5 (`AI_FAILURE_AUDIT.md`)

**Student:** Nguyen Ha Linh (`24520963`) | **Email:** `24520963@gm.uit.edu.vn` | **Course:** UIT MSIS207  
**Audit Protocol:** Document every AI hallucination or misleading prompt trap encountered during Lab 5 Exercises & Homeworks 1–3, including the triggering prompt, root cause engineering analysis, and the verified manual production code fix.

---

## Failure #01 — The Reactive Loop WebSocket (`useEffect([..., messages])`)
- **Misleading Prompt:** *"Include `messages` in the `useEffect` dependency array of `useRealtimeRoom` so ESLint exhaustive-deps passes."*
- **Root Cause:** Re-opens Pusher WebSocket on every incoming chat message.
- **Verified Fix:** Restrict deps strictly to `[roomId, dispatch]` + `channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()` in `src/hooks/useRealtimeRoom.js`.
- **Status:** Verified & Fixed (`1 Active Socket` preserved).

## Failure #02 — Deprecated Firebase v8 Namespaces (`firebase.initializeApp`)
- **Misleading Prompt:** *"Use `import firebase from 'firebase/app'` and `firebase.auth().signInWithPopup(...)`."*
- **Root Cause:** Global `firebase.*` namespace removed in Firebase v9+/v11.
- **Verified Fix:** Modular `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup` in `src/lib/firebase.js`.
- **Status:** Verified & Fixed.

## Failure #03 — Obsolete Mongoose Callbacks & Race Conditions
- **Misleading Prompt:** *"Use `Reel.findById(id, (err, doc) => { doc.endorsements++; doc.save(); })` with `{ useNewUrlParser: true }`."*
- **Root Cause:** Mongoose 8 dropped query callbacks and legacy driver flags; read-modify-write loses concurrent updates.
- **Verified Fix:** Express 5 async `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` in `server/routes/reels.js`.
- **Status:** Verified & Fixed.

## Failure #04 — Dead UI Dependencies & Secondary `useEffect` Pagination
- **Misleading Prompt:** *"Install `react-ticker` and `@material-ui/core`, and slice pages inside `useEffect`."*
- **Root Cause:** EOL packages conflict with React 19; `useEffect` derived state triggers extra render cascades.
- **Verified Fix:** Pure `useMemo` derivation in `src/components/EvidenceGrid.jsx` + GPU `@keyframes marquee` in `src/styles/Reels.css`.
- **Status:** Verified & Fixed.

## Failure #05 — Unguarded Autonomous Agent Execution (Zero-Consent Mutation)
- **Misleading Prompt:** *"Allow `sendSupportMessage` and `draftCommunityAppeal` to immediately post or mutate state without prompting the user."*
- **Root Cause:** Indirect prompt injection from untrusted chat/web data can trigger unauthorized mutations.
- **Verified Fix:** Mandatory `await client.requestUserInteraction(...)` consent modal in `src/hooks/useWebMcpChatTools.js` and `src/hooks/useWebMcpCopilot.js`.
- **Status:** Verified & Fixed.

## Failure #06 (HW 1) — Non-Idempotent Petition Endorsements (Missing E11000 Guard)
- **Misleading Prompt:** *"Implement `POST /api/v2/reels/:id/signatures` by directly incrementing `endorsements` with `$inc: { endorsements: 1 }` on every request."*
- **Root Cause:** Without a compound unique index `{ reelId: 1, voterHash: 1 }` in `AppealSignature`, a single user or retry storm can inflate petition counts indefinitely.
- **Verified Fix:** Insert `AppealSignature` with SHA-256 `voterHash` first; intercept duplicate key (`E11000`) and return **HTTP 409 Conflict** with zero `$inc` mutation (`server/models/AppealSignature.js` & `server/routes/reels.js`).
- **Status:** Verified & Fixed (`201` on first sign, `409 Conflict` on duplicate with zero `$inc` increment).
