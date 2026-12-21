# Task Decomposition & Work Breakdown Structure (WBS)

**Project:** `lab02-react-vdom-state`  
**Author:** Nguyen Ha Linh (24520963) - UIT VNUHCM (MSIS207)

---

## Phase 0: Setup & Contracts

- [x] **0.1 Project Initialization**: Initialize clean Vite + Vanilla JS project in `lab02-react-vdom-state/` with `package.json`, `index.html`, `src/main.js`, and `src/styles/main.css`.
- [x] **0.2 Engineering Rules**: Create `project-rules.md` with banned anti-patterns, mandatory standards, and student metadata.
- [x] **0.3 Work Breakdown Structure**: Create `TASK_DECOMPOSITION.md` covering Phases 0 through 7.

---

## Phase 1: In-Class Sprint 1 (VNode & Mounting Engine)

- [x] **1.1 VNode Factory (`createElement` / `h`)**: Define immutable Virtual DOM node structure (`type`, `props`, `children`, `key`).
- [x] **1.2 DOM Renderer (`mount`)**: Recursively convert VNodes into real DOM nodes using `document.createElement`, `document.createTextNode`, and `replaceChildren`.
- [x] **1.3 Attribute & Style Binding**: Safely apply `className`, `dataset`, `aria-*`, boolean attributes, and style objects without `innerHTML`.
- [x] **1.4 Smoke Demo**: Render a semantic static component tree into `#app` and verify output.

---

## Phase 2: In-Class Sprint 2 (Reactive `useState` & Event Delegation)

- [x] **2.1 Hook Runtime (`useState`)**: Implemented `stateStore`, `cursor`, `setRenderer`, `resetCursor`, and `useState` with functional updates and `Object.is` bailout.
- **2.2 VDOM Diffing / Reconciliation**: Implement keyed child diffing and minimal DOM patching (`patch`) to preserve focus and input state.
- [x] **2.3 Root Event Delegation**: Implemented `setupEventDelegation(rootContainer)` for `click`, `input`, `keydown`, and `change` via `__vnode.props` traversal.
- [x] **2.4 Interactive Verification**: Built `TaskManagerApp.js` with stable UUID keys, add/toggle/filter (`ALL`, `ACTIVE`, `DONE`), semantic HTML, and root Event Delegation.

---

## Phase 3: Performance & Sprint 3 (Memo, Windowing, 4-State FSM)

- [x] **3.1 Component Memoization (`memo`)**: Implemented `memo(FunctionalComponent)` with `shallowEqual` using `Object.is`.
- [x] **3.2 List Windowing / Virtualization**: Implemented `calculateWindow` returning `{ startIndex, endIndex, offsetY, totalHeight }` and unit tests.
- [x] **3.3 4-State Finite State Machine (FSM)**: Implemented strict `IDLE | LOADING | SUCCESS | ERROR` transitions in `DataFeedSprint3.js` with skeleton loader and retry UI.
- [x] **3.4 Performance Benchmark**: Verified FSM rendering, `memo`, and windowing unit checks.

---

## Phase 4: HW1 (WCAG 2.2 AA Data-Grid)

- [x] **4.1 Semantic Table Structure**: Built `<table role="grid">` with `<thead>`, `<tbody>`, `<th scope="col">`, and `aria-sort` in `DataGrid.js`.
- [x] **4.2 Keyboard Navigation**: Implemented `keydown` + `e.key` cell navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Enter`, `Space`).
- [x] **4.3 Sorting, Filtering & Live Announcements**: Connected `dataGridLogic.js` sorting, search filtering, pagination, and `aria-live="polite"` status updates.
- [x] **4.4 WCAG 2.2 AA Contrast & Focus**: Added high-contrast styling (>= 4.5:1), >= 24x24px targets, and `:focus-visible` outlines in `datagrid.css`.

---

## Phase 5: HW2 (Concurrent FIFO Audio Visualizer Queue)

- [x] **5.1 FIFO Queue Manager**: Implemented `AudioTaskQueue` in `src/hw2/AudioTaskQueue.js` with `AbortController`, `enqueue`, `cancelCurrent`, `cancelAll`, `AudioBufferSourceNode` cleanup, and offline synth buffer fallback.
- [x] **5.2 Web Audio API & Canvas Visualizer**: Connected `AnalyserNode` (`fftSize = 256`) to `<canvas>` via `requestAnimationFrame` in `AudioVisualizer.js` with zero per-frame VDOM state updates.
- [x] **5.3 Concurrency & Lifecycle Cleanup**: Handled rapid enqueue/cancel actions and cancelled `requestAnimationFrame` / disconnected audio nodes on stop and unmount.
- [x] **5.4 Accessible Controls**: Provided semantic `<button>` controls (`Enqueue Track`, `Play`/`Next Track`, `Cancel Active`, `Clear Queue`) and `aria-live="polite"` status updates.

---

## Phase 6: HW3 (High-Concurrency Flash-Sale Engine - 8+ commits)

- [x] **6.1 Commit 1 - Domain Model & Seed Catalog**: Defined Vietnam 11.11 Mega-Sale items and buyer profile in `src/hw3/catalog.js`.
- [x] **6.2 Commit 2 - Timestamp-Driven Countdown (`rAF`)**: Implemented `createAntiDriftTimer` in `src/hw3/antiDriftTimer.js` using `Date.now()` and `requestAnimationFrame`.
- [x] **6.3 Commit 3 - Optimistic UI & 4-State Checkout FSM**: Implemented `inventoryFsm.js` for reservation, lock expiry rollback, and checkout confirmation.
- [x] **6.4 Commit 4 - Concurrency Lock & Request Queue**: Implemented `StockLockCoordinator` and `runConcurrencyBurst` in `src/hw3/concurrencySim.js`.
- [x] **6.5 Commit 5 - Flash-Sale UI & Reservation Controls**: Created `FlashSaleApp.js` with countdown, product cards, and Reserve/Checkout/Release actions.
- [x] **6.6 Commit 6 - Accessible Flash-Sale Styling**: Created `flashsale.css` with WCAG AA contrast, lock-expiry progress bar, and responsive grid.
- [x] **6.7 Commit 7 - Unit & Concurrency Tests**: Added `hw3.test.js` verifying FSM invariants, lock expiry, sold-out guard, and zero negative stock.
- [x] **6.8 Commit 8 - Unified Navigation Shell**: Wired Sprints 1–3 and HW1–HW3 into `index.html` and `src/main.js` with student header/footer.

---

## Phase 7: AI Failure Mode Audit & Final Verification

- [x] **7.1 Anti-Pattern Scan**: Audited `src/` and `index.html` for zero `var`, `keypress`, `keyCode`, `innerHTML`, `onclick=`, `setInterval` countdowns, or unstable keys, and documented 4 failure modes in `AI_FAILURE_AUDIT.md`.
- [x] **7.2 Accessibility & Semantic Audit**: Verified landmark structure, keyboard-only navigation, and `aria-*` attributes across all modules.
- [x] **7.3 Build & Runtime Verification**: Verified `npm run build`, `src/core/performance.test.js`, and `src/hw3/hw3.test.js` pass with zero errors.
- [x] **7.4 Documentation & Commit History Check**: Created `README.md` and confirmed Conventional Commits history and simple English across all files.
