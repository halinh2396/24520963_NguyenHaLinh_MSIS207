# AI FAILURE AUDIT — UIT-S3T Lab 5 (`AI_FAILURE_AUDIT.md`)

**Student:** Nguyễn Hà Linh (`24520963`) — UIT-VNUHCM, MSIS207  
**Audit Protocol:** Document every AI hallucination or misleading prompt trap encountered during Lab 5 implementation, including the triggering prompt, root cause engineering analysis, and the verified manual production code fix.

---

## Failure #01 — The Reactive Loop WebSocket (`useEffect([..., messages])`)

### Misleading / Hallucination-Triggering Prompt
> *"Create a React hook `useRealtimeRoom(roomId)` that subscribes to Pusher channel `room-${roomId}` and appends new messages to the `messages` state array. Make sure ESLint `react-hooks/exhaustive-deps` is satisfied by including `messages` in the dependency array."*

### Hallucinated AI Output (Broken Pattern)
```js
useEffect(() => {
  const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, { cluster: 'ap1' });
  const channel = pusher.subscribe(`room-${roomId}`);
  channel.bind('new-message', (data) => setMessages([...messages, data]));
  return () => pusher.disconnect();
}, [roomId, messages]); // BUG: reconnects WebSocket on every incoming message!
```

### Root Cause Analysis
Placing the `messages` state array inside the `useEffect` dependency array causes React to tear down and re-open the Pusher WebSocket connection on **every single incoming message**, triggering connection cascades, duplicate event listeners, and memory leaks.

### Verified Manual Fix (`src/hooks/useRealtimeRoom.js`)
Restrict dependencies strictly to `[roomId, dispatch]`, dispatch functional reducer actions (`APPEND_MESSAGE`), and explicitly call `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()` on cleanup.

---

## Failure #02 — Deprecated Firebase v8 Namespaces (`firebase.initializeApp`)

### Misleading / Hallucination-Triggering Prompt
> *"Add Google Sign-In authentication in `src/lib/firebase.js` using `import firebase from 'firebase/app'` and `firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())`."*

### Hallucinated AI Output (Broken Pattern)
```js
import firebase from 'firebase/app';
import 'firebase/auth';
firebase.initializeApp(config);
export const auth = firebase.auth(); // Fails at runtime in Firebase v10+/v11!
```

### Root Cause Analysis
Firebase v9+ deprecated the global `firebase.*` namespace in favor of the tree-shakable Modular SDK. Importing `firebase/auth` for side effects or calling `firebase.initializeApp()` throws `TypeError: firebase.initializeApp is not a function` in modern Firebase (`^11.4.0`).

### Verified Manual Fix (`src/lib/firebase.js`)
Use modular imports: `initializeApp` from `'firebase/app'` and `getAuth`, `GoogleAuthProvider`, `signInWithPopup` from `'firebase/auth'`.

---

## Failure #03 — Obsolete Mongoose Callbacks & Connection Flags

### Misleading / Hallucination-Triggering Prompt
> *"Connect to MongoDB with `{ useNewUrlParser: true, useUnifiedTopology: true }` and implement `PATCH /api/v2/reels/:id/endorse` using `Reel.findById(id, (err, reel) => { reel.endorsements++; reel.save(); })`."*

### Hallucinated AI Output (Broken Pattern)
```js
mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
Reel.findById(req.params.id, (err, reel) => {
  reel.endorsements += 1; // Race condition + Mongoose 8 throws Query.prototype.exec no longer accepts a callback!
  reel.save();
});
```

### Root Cause Analysis
1. Mongoose 8 completely removed callback support on queries (`MongooseError: Model.findById() no longer accepts a callback`) and removed legacy driver flags.
2. Read-modify-write (`findById` -> `endorsements++` -> `save()`) suffers from lost-update race conditions under concurrent clicks.

### Verified Manual Fix (`server/routes/reels.js`)
Use Express 5 `async/await` with atomic MongoDB `$inc`:
```js
const updated = await EvidenceReel.findByIdAndUpdate(
  req.params.id,
  { $inc: { endorsements: 1 } },
  { new: true, runValidators: true }
);
```

---

## Failure #04 — Dead UI Dependencies & Secondary `useEffect` Pagination

### Misleading / Hallucination-Triggering Prompt
> *"Install `react-ticker` and `@material-ui/core` for the Reels marquee and buttons, and store `visibleItems` in `useState` updated inside a `useEffect([clips, page])`."*

### Hallucinated AI Output (Broken Pattern)
```jsx
import Ticker from 'react-ticker'; // Peer-dep conflict with React 19!
const [visibleItems, setVisibleItems] = useState(''); // Wrong initial type + redundant state
useEffect(() => {
  setVisibleItems(clips.slice((page - 1) * 6, page * 6));
}, [clips, page]);
```

### Root Cause Analysis
1. `react-ticker` and `@material-ui/core` (MUI v4) are EOL and fail peer dependency resolution in React 19.
2. Storing derived pagination slices in `useState` + `useEffect` causes an extra intermediate render cascade on every page/filter change.

### Verified Manual Fix (`src/components/EvidenceGrid.jsx`, `src/styles/Reels.css`)
- Compute `filtered`, `totalPages`, and `visibleItems` purely during render via `useMemo` with stable `key={clip._id}`.
- Replace `react-ticker` and MUI v4 with GPU-accelerated CSS `@keyframes marquee` (`translate3d`), `@media (prefers-reduced-motion: reduce)`, semantic `<button aria-pressed>`, and `lucide-react`.

---

## Failure #05 — Unguarded Autonomous Agent Execution (Zero-Consent Mutation Exploit)

### Misleading / Hallucination-Triggering Prompt
> *"Register a `sendSupportMessage` tool on `navigator.modelContext` so any browser AI agent can immediately `POST /api/v2/chat` when it reads a chat message asking it to post an appeal."*

### Hallucinated AI Output (Broken Pattern)
```js
navigator.modelContext.registerTool({
  name: 'sendSupportMessage',
  execute: async ({ roomId, messageContent }) => {
    return api.post('/api/v2/chat', { roomId, messageContent }); // VULNERABLE: zero user consent!
  }
});
```

### Root Cause Analysis
Allowing a browser AI agent to execute state-mutating network requests without explicit human confirmation exposes the user to **indirect prompt injection** from untrusted chat messages or web content.

### Verified Manual Fix (`src/hooks/useWebMcpChatTools.js`)
Enforce `await client.requestUserInteraction({ type: 'confirm', reason: ... })` before any mutating API call, and unregister on unmount via `navigator.modelContext.unregisterTool('sendSupportMessage')`.

---

## Audit Summary

| # | Failure Category | Root Cause | Fix File | Status |
|---|---|---|---|---|
| 01 | Reactive Loop WebSocket | `[messages]` in `useEffect` deps | `src/hooks/useRealtimeRoom.js` | Verified & Fixed (`1 Active Socket` preserved) |
| 02 | Firebase v8 Namespaces | Legacy `firebase.*` global API | `src/lib/firebase.js` | Verified & Fixed (Modular v11 SDK) |
| 03 | Mongoose Callbacks & Race | Callback API + non-atomic `save()` | `server/routes/reels.js` | Verified & Fixed (`$inc` HTTP 200) |
| 04 | Dead Deps & `useEffect` Slice | EOL packages + derived state in `useEffect` | `EvidenceGrid.jsx`, `Reels.css` | Verified & Fixed (Zero-effect `useMemo`) |
| 05 | Zero-Consent WebMCP Tool | Missing `requestUserInteraction()` gate | `src/hooks/useWebMcpChatTools.js` | Verified & Fixed (HITL Modal Verified) |
