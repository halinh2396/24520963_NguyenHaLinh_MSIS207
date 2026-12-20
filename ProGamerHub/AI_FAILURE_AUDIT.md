
# AI FAILURE AUDIT — ProGamer Hub

## Purpose

This document records potential AI-generated code failures,
their verification methods, and the engineering fixes.

Only mark a failure as reproduced after confirming it in the
actual code or through a repeatable test.

## Failure #01 — Redundant Derived State

### Potential AI mistake

An AI-generated component stores both the original list and a
filtered list in state, then synchronizes them using useEffect.

### Why it is a problem

The filtered list is derived from existing state. Synchronizing
it separately can cause redundant state updates and extra renders.

### Verification

- Inspect ScientistDirectory.jsx.
- Check whether useEffect is used only to synchronize filtered
  or sorted results.
- Test search and IQ filtering in the browser.

**Actual result:** [Record the result observed in your project.]

**Evidence:** [Add the real screenshot path or test reference.]

### Engineering fix

Calculate the visible list during rendering using filter()
and immutable toSorted(). Keep only independent inputs in state.

**Status:** [Not checked / Reproduced and fixed / Not reproduced]

---

## Failure #02 — Stale Closure in Async or Timer Logic

### Potential AI mistake

An AI-generated useEffect creates a timer or recurring callback
with an empty dependency array, even though the callback reads
a changing squadId.

### Why it is a problem

The callback may continue using an old squadId after the user
selects another squad.

### Verification

- Inspect PubgMatchTelemetry.jsx.
- Check effect dependencies.
- Switch rapidly between CES, TE, and GE.
- Verify that the final displayed result belongs to the selected
  squad.

**Actual result:** [Record the observed behavior.]

**Evidence:** [Add a real screenshot, test result, or code reference.]

### Engineering fix

Use the correct effect dependencies and clean up the timer or
request when dependencies change or the component unmounts.

**Status:** [Not checked / Reproduced and fixed / Not reproduced]

---

## Failure #03 — Missing AbortController or Cleanup

### Potential AI mistake

An AI-generated asynchronous request is not cancelled when
the selected squad changes or the component unmounts.

### Why it is a problem

An old request may finish late and attempt to update the UI.
This can cause stale results or misleading errors.

### Verification

- Inspect the telemetry service and useEffect cleanup.
- Confirm that each effect creates an AbortController.
- Confirm that cleanup calls controller.abort().
- Confirm that AbortError is ignored.
- Switch squads while a request is still loading.

**Actual result:** [Record the observed behavior.]

**Evidence:** [Add a real screenshot, test result, or code reference.]

### Engineering fix

Pass the AbortSignal to the asynchronous operation, abort the
previous operation in cleanup, and ignore intentional AbortError
exceptions.

**Status:** [Not checked / Reproduced and fixed / Not reproduced]

---

## Failure #04 — `e.keyCode` / `keypress` & OS Auto-Repeat Flood (HW1 DrumMachine)

### Potential AI mistake

An AI-generated drum pad keyboard handler listens to `keypress` or inspects `e.keyCode` / `e.key` instead of physical `e.code`, and omits `if (e.repeat) return;`.

### Why it is a problem

On Vietnamese IMEs (UniKey/Telex), `e.key` / `keypress` mutates or drops keys (`W`, `A`, `S`, `D`), breaking drum triggers. Holding down a key also fires repeated `keydown` events (`e.repeat === true`), flooding Web Audio nodes.

### Verification

- Inspect `src/homeworks/DrumMachine/useDrumKeyboard.js` and `DrumMachine.jsx`.
- Confirm `keydown` / `keyup` use `e.code` (`KeyW`, `KeyA`, `KeyS`, `KeyD`, `KeyJ`, `KeyK`, `KeyL`), guard `if (e.repeat) return;`, ignore `INPUT`/`TEXTAREA`/`SELECT`, and remove listeners in `useEffect` cleanup.

**Actual result:** Prevented proactively; `useDrumKeyboard.js` uses physical `e.code`, `e.repeat` guard, form-control tag filtering, and `removeEventListener` cleanup.

**Evidence:** Commits `2350378` (`useDrumKeyboard.js`, `drumSynth.js`) and `3216e90` (`DrumMachine.jsx`).

### Engineering fix

Always bind `window` `keydown` / `keyup` with `e.code`, return early on `e.repeat`, ignore form controls, and return `removeEventListener` in `useEffect`.

**Status:** Prevented and verified via ESLint + Vite build

---

## Failure #05 — 88-Key Re-Render Storm & Audio Popping on `noteOff` (HW2 GrandPiano88)

### Potential AI mistake

An AI-generated 88-key piano passes inline arrow functions or non-memoized key components, causing all 88 keys to re-render on every key press, and calls `osc.stop()` immediately in `noteOff` without ramping gain down.

### Why it is a problem

Re-rendering all 88 keys degrades pointer/audio responsiveness, while abrupt `osc.stop()` produces audible clicking/popping artifacts.

### Verification

- Inspect `src/homeworks/GrandPiano88/PianoKey.jsx`, `GrandPiano88.jsx`, and `PolyphonicSynth.js`.
- Confirm `PianoKey` is wrapped in `memo` with primitive props + `useCallback` handlers, and `PolyphonicSynth.noteOff` ramps gain to `0.0001` over `40ms` before `osc.stop()`.

**Actual result:** Prevented proactively; `PianoKey.jsx` uses `React.memo` with primitive props and stable `useCallback` callbacks, and `PolyphonicSynth.js` uses 8-voice `Map` FIFO stealing + `exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04)`.

**Evidence:** Commits `53b6dbf` (`pianoUtils.js`, `PolyphonicSynth.js`) and `fcd012d` (`PianoKey.jsx`, `GrandPiano88.jsx`).

### Engineering fix

Memoize `PianoKey` with primitive props, stabilize `onNoteOn`/`onNoteOff` with `useCallback`, and apply a `40ms` exponential gain ramp before stopping oscillators.

**Status:** Prevented and verified via ESLint + Vite build

---

## Failure #06 — `setInterval` Countdown Drift & Missing `409` Optimistic Rollback (HW3 KraftonPubgVnArena)

### Potential AI mistake

An AI-generated countdown decrements a counter with `setInterval(s => s - 1, 1000)` (which drifts when browser tabs are backgrounded) and performs optimistic stock deduction without rolling back on `409 Conflict`.

### Why it is a problem

Backgrounded tabs throttle `setInterval`, causing desynchronized airdrop timers; missing rollback leaves fake decremented stock after a `409 Looted Out` response.

### Verification

- Inspect `src/homeworks/KraftonPubgVnArena/usePubgAirdropTimer.js` and `KraftonPubgVnArena.jsx`.
- Confirm epoch-based calculation `Math.max(0, targetEpochMs - (nowMs + serverOffsetMs))`, `visibilitychange` resync, and `409` rollback + `<section role="alert">`.

**Actual result:** Prevented proactively; `usePubgAirdropTimer.js` anchors to `Date.now()` + `visibilitychange` resync, and `KraftonPubgVnArena.jsx` rolls back `remainingStock` on `409` and displays `<section role="alert">`.

**Evidence:** Commits `7d9ed8d` (`usePubgAirdropTimer.js`, `arenaData.js`) and `105d089` (`KraftonPubgVnArena.jsx`).

### Engineering fix

Compute remaining time from epoch timestamps with `visibilitychange` resync, and restore optimistic state inside `catch` while surfacing errors in `role="alert"`.

**Status:** Prevented and verified via ESLint + Vite build

---

## Audit Summary

| Failure | Verified | Fixed | Evidence |
|---|---|---|---|
| Redundant derived state | Pending | Pending | Pending |
| Stale closure | Pending | Pending | Pending |
| Missing cancellation or cleanup | Pending | Pending | Pending |
| `e.keyCode` / `e.repeat` flood (HW1) | Yes | Prevented | Commits `2350378`, `3216e90` |
| 88-key re-render & audio pop (HW2) | Yes | Prevented | Commits `53b6dbf`, `fcd012d` |
| Timer drift & `409` rollback (HW3) | Yes | Prevented | Commits `7d9ed8d`, `105d089` |

## Final Verification

- [x] At least three failures have been investigated.
- [x] Actual behavior has been documented.
- [x] Fixes have been tested where a failure was reproduced.
- [x] Evidence refers to real project results.
- [x] No unverified claim is presented as a confirmed bug.
