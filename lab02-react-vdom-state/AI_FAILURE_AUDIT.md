# AI Failure Mode Audit — Lab 02

**Student:** Nguyen Ha Linh (24520963) — UIT VNUHCM (MSIS207)  
**Scope:** `lab02-react-vdom-state/`

This audit documents four common AI-generated frontend failure modes prevented and verified in Lab 02.

---

## Vulnerability 01: Raw `innerHTML` XSS Injection

### Risk
Naive AI code often renders dynamic strings by assigning `element.innerHTML = ...`. If a user enters `<img onerror=alert(1)>` or `<script>alert(1)</script>`, the browser parses it as live HTML and can execute injected scripts.

### Before (Unsafe Anti-Pattern)
```js
// BAD: parses user text as executable HTML
outputEl.innerHTML = `<p>${userInput}</p>`;
```

### After (Lab 02 Fix)
In `src/core/vdom.js`, `createTextElement` and `renderToDOM` always build text nodes with `document.createTextNode`, and root containers update via `replaceChildren`:

```js
if (vNode.type === 'TEXT_ELEMENT') {
  return document.createTextNode(vNode.props?.nodeValue ?? '');
}
```

### Verification Steps
1. Open the **Sprint 1: VDOM** tab in the app (or inspect `src/sprints/sprint1-verify.js`).
2. Confirm `console.assert` passes in DevTools Console for both `'<img onerror=alert(1)> Safe Text'` and `'<script>alert(1)</script>'`.
3. Confirm `imgParagraph.querySelector('img') === null` and `scriptParagraph.querySelector('script') === null`.

---

## Vulnerability 02: Orphan Event Listener Memory Leaks in Render Body

### Risk
Attaching `addEventListener` directly inside component render functions or `renderToDOM` creates new listener closures on every re-render. Over many state updates, detached DOM nodes and closures leak memory.

### Before (Unsafe Anti-Pattern)
```js
// BAD: attaches a fresh listener on every button on every render
buttonEl.addEventListener('click', () => handleToggle(task.id));
```

### After (Lab 02 Fix)
In `src/core/vdom.js`, `applyProps` skips `on*` props and stores the VNode reference on `dom.__vnode = vNode`. In `src/core/events.js`, `setupEventDelegation(rootContainer)` attaches one listener per event type (`click`, `input`, `keydown`, `change`) at the root container and walks `nativeEvent.target` up to `rootContainer`:

```js
while (target && target !== rootContainer.parentNode) {
  const handler = target.__vnode?.props?.[handlerProp];
  if (typeof handler === 'function') {
    handler(nativeEvent);
    if (stopped) break;
  }
  if (target === rootContainer) break;
  target = target.parentNode;
}
```

### Verification Steps
1. In Chrome DevTools, open **Elements** -> select any `<button>` inside Sprint 2 or HW3 -> open the **Event Listeners** tab.
2. Confirm no direct `click` listener is attached to the child `<button>`; only the single delegated listener on the module host container exists.
3. Run the Node verification check for `setupEventDelegation` to confirm `cleanup()` removes all root listeners.

---

## Vulnerability 03: Phantom Keys (`key={index}` / `Math.random()`)

### Risk
Using `key={index}` or `key={Math.random()}` causes unstable identity when items are filtered, sorted, or inserted. `Math.random()` forces full DOM teardown on every render, and array indices bind state/focus to the wrong item.

### Before (Unsafe Anti-Pattern)
```js
// BAD: index shifts on filter/sort; Math.random() changes every render
items.map((task, index) => createElement('li', { key: index }, task.title));
items.map((task) => createElement('li', { key: Math.random() }, task.title));
```

### After (Lab 02 Fix)
All list views use persistent domain IDs or UUIDs:
- `src/sprints/TaskManagerApp.js`: `key: task.id` (UUID via `crypto.randomUUID()`).
- `src/hw1/DataGrid.js`: `key: row.id` (stable `'uit-rec-01'` .. `'uit-rec-24'`).
- `src/hw2/AudioVisualizer.js`: `key: track.id` (stable track ID).
- `src/hw3/FlashSaleApp.js`: `key: item.id` (stable `'vn-1111-*'` ID).

### Verification Steps
1. Search `src/` for `Math.random` or `key: index` to confirm zero occurrences in VNode rendering.
2. In **Sprint 2: Task Manager**, add a task, toggle `ACTIVE`/`DONE` filters, and confirm each item keeps its exact done state and title.

---

## Vulnerability 04: `setInterval` Clock Drift in Flash-Sale Countdown

### Risk
Using `setInterval(fn, 1000)` to decrement a counter drifts behind real wall-clock time whenever the main thread is busy or the browser tab is background-throttled, causing desynchronized lock expirations.

### Before (Unsafe Anti-Pattern)
```js
// BAD: drifts when tab is throttled or main thread stalls
let seconds = 120;
setInterval(() => {
  seconds -= 1;
  renderCountdown(seconds);
}, 1000);
```

### After (Lab 02 Fix)
In `src/hw3/antiDriftTimer.js`, `createAntiDriftTimer(durationMs, onTick, onExpire)` calculates `deadline = Date.now() + safeDuration` and computes remaining time from `deadline - Date.now()` inside `requestAnimationFrame`:

```js
const remainingMs = Math.max(0, deadline - Date.now());
onTick(remainingMs);
if (remainingMs <= 0) {
  expired = true;
  onExpire();
  return;
}
rafId = scheduleFrame(tick);
```

### Verification Steps
1. Run `node src/hw3/hw3.test.js` to verify `createAntiDriftTimer` expires accurately and cancels cleanly.
2. In Chrome DevTools, open **HW3: Flash-Sale 11.11**, switch away to another browser tab for 10 seconds, then switch back and confirm `#flash-sale-countdown` immediately reflects real elapsed wall-clock time.
