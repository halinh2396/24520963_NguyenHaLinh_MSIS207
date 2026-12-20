# Project Rules & Engineering Standards

## Student Metadata

- **Student Name:** Nguyen Ha Linh
- **Student ID:** 24520963
- **Institution:** UIT - VNUHCM
- **Course:** MSIS207 - Web Application Development
- **Module:** Lab 02 - Virtual DOM, Reactive State & High-Concurrency UI

---

## Strictly Banned Anti-Patterns

The following patterns are strictly forbidden across all source files, tests, and documentation:

1. **`var` declarations**: Never use `var`. It causes function-scoping bugs and hoisting issues.
2. **Legacy keyboard events (`keypress` / `e.keyCode`)**: Never use `keypress`, `e.keyCode`, or `e.which`. They are deprecated and inconsistent across browsers and keyboard layouts.
3. **Raw `innerHTML` injection**: Never assign untrusted or dynamic strings to `innerHTML`, `outerHTML`, or `document.write()`. This prevents XSS vulnerabilities and avoids destroying DOM state.
4. **Inline `onclick=` handlers**: Never use inline HTML event attributes such as `onclick="..."`, `onchange="..."`, or `onkeydown="..."`.
5. **`setInterval` for countdowns**: Never use `setInterval` to drive countdown timers. `setInterval` drifts over time and breaks when tabs are throttled. Use `requestAnimationFrame` with delta/timestamp calculation against a target deadline (`Date.now()` or `performance.now()`).
6. **Unstable list keys (`key={index}` or `key={Math.random()}`)**: Never use array indices or random values as VNode keys. Unstable keys break reconciliation, cause state corruption, and force unnecessary DOM recreations.
7. **`div`-soup**: Never wrap everything in generic `<div>` tags when a meaningful HTML element exists.

---

## Mandatory Standards

All code in `lab02-react-vdom-state/` must follow these rules:

1. **Block-scoped bindings (`const` / `let`)**: Default to `const` for all bindings; use `let` only when reassignment is required.
2. **Modern keyboard handling (`keydown` / `e.key`)**: Always listen to `keydown` (or `keyup`) and inspect `e.key` (e.g., `'Enter'`, `'Escape'`, `'ArrowDown'`, `'Tab'`).
3. **Safe DOM text & child updates (`document.createTextNode` + `replaceChildren`)**: Build text nodes with `document.createTextNode()` and update containers with `element.replaceChildren(...)` or surgical DOM patches.
4. **Root Event Delegation**: Attach event listeners at the application root container (or section root) and route actions using `e.target.closest(...)` and `data-*` attributes, rather than attaching per-item listeners inside loops.
5. **Semantic HTML**: Use proper landmarks and elements such as `<main>`, `<section>`, `<header>`, `<nav>`, `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`, `<button>`, `<label>`, and `<input>` with proper `aria-*` attributes where needed.
6. **Conventional Commits**: Every Git commit must follow Conventional Commits format:
   - `feat(scope): ...`
   - `fix(scope): ...`
   - `perf(scope): ...`
   - `refactor(scope): ...`
   - `docs(scope): ...`
   - `chore(scope): ...`
7. **Simple English**: Write all code identifiers, comments, UI copy, commit messages, and documentation in clear, simple English.
