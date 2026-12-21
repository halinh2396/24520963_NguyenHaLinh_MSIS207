# Lab 02: Virtual DOM, Reactive State & High-Concurrency UI

- **Student:** Nguyen Ha Linh
- **Student ID:** 24520963
- **Institution:** UIT - VNUHCM
- **Course:** MSIS207 — Web Application Development

---

## Run & Test Commands

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Build production bundle
npm run build

# Run unit & concurrency tests (Node.js)
node src/core/performance.test.js
node src/hw3/hw3.test.js
```

---

## Implemented Modules

### Core Engine (`src/core/`)
- **`vdom.js`**: `createTextElement`, `createElement` (with `WeakSet` cycle guard), and `renderToDOM` (functional components, SVG namespace support, XSS-safe `createTextNode`, `__vnode` binding).
- **`state.js`**: Indexed hook runtime (`stateStore`, `cursor`, `setRenderer`, `resetCursor`, `clearStateStore`, `useState` with functional updaters and `Object.is` bailout).
- **`events.js`**: `setupEventDelegation` attaching single root listeners for `click`, `input`, `keydown`, and `change`.
- **`performance.js`**: `shallowEqual`, `memo`, and `calculateWindow` virtual list calculator.

### In-Class Sprints (`src/sprints/`)
- **Sprint 1 (`sprint1-verify.js`)**: Semantic `<main>`, `<header>`, `<section>`, `<button>` mount and XSS payload `console.assert` verification.
- **Sprint 2 (`TaskManagerApp.js`)**: Reactive task manager with stable UUID keys, add/toggle/filter (`ALL`, `ACTIVE`, `DONE`), and root Event Delegation.
- **Sprint 3 (`DataFeedSprint3.js`)**: Strict 4-state FSM (`IDLE | LOADING | SUCCESS | ERROR`) with animated pulsing CSS skeleton and retry controls.

### Homework Assignments (`src/hw1/`, `src/hw2/`, `src/hw3/`)
- **HW1 (`DataGrid.js`, `dataGridLogic.js`)**: WCAG 2.2 AA accessible `<table role="grid">` with 24 UIT course records, sorting, filtering, pagination, `keydown` cell navigation (`Arrow*`, `Enter`, `Space`), and `aria-live="polite"` announcements.
- **HW2 (`AudioTaskQueue.js`, `AudioVisualizer.js`)**: Concurrent FIFO audio queue with `AbortController` cancellation, offline synth buffer fallback, and 60fps `AnalyserNode` `<canvas>` visualizer with zero per-frame VDOM re-renders.
- **HW3 (`catalog.js`, `antiDriftTimer.js`, `inventoryFsm.js`, `concurrencySim.js`, `FlashSaleApp.js`)**: Vietnam 11.11 Mega-Sale engine with `requestAnimationFrame` + `Date.now()` zero-drift countdown, optimistic reservation lock FSM, lock-expiry rollback, and serialized `StockLockCoordinator` preventing negative inventory under concurrent bursts.
