# Project Rules & AI Governance — ProGamerHub (Lab 3)

**Student:** Nguyen Ha Linh  
**Student ID (MSSV):** 24520963  
**Institution:** UIT - VNUHCM  
**Course:** MSIS207 — Web Application Development  
**Project:** ProGamerHub (EX1–EX3 & HW1–HW3)

---

## 1. Technology Stack

- **Framework:** React 19 (functional components & hooks only; `createRoot` entry point)
- **Build Tool:** Vite
- **Language:** JavaScript (ES2024+)
- **Styling:** CSS Modules (`*.module.css`) + responsive design (mobile-first down to `375px` with zero horizontal overflow)
- **Audio / Browser APIs (HW1–HW2):** Web Audio API (`AudioContext`) and modern Pointer/Keyboard events (`e.key` / `e.code`)

---

## 2. BANNED Patterns (Strict Prohibition)

The following legacy, unsafe, or anti-pattern constructs are **strictly banned** across all source files:

1. **`class extends React.Component`** — Use functional components only.
2. **`ReactDOM.render`** — Use `createRoot(document.getElementById('root')).render(...)` from `react-dom/client`.
3. **`defaultProps`** — Use ES2024 default parameter values in function component signatures.
4. **`import * as React`** — Use named imports (`import { useState, useEffect, useId } from 'react'`).
5. **`keyCode` / `keypress`** — Use modern `keydown` / `keyup` events with `e.code` or `e.key`.
6. **`window.alert`** (and `confirm` / `prompt`) — Use accessible in-UI feedback (`role="alert"`, `<output>`, or status banners).
7. **`http://` URLs** — Always use `https://` for external links, assets, and endpoints.
8. **Redundant `useEffect` for derived state** — Compute derived values (filtered lists, sorted arrays, counts, totals) directly during render instead of syncing state inside `useEffect`.
9. **`.sort()` / `.push()` mutation** — Never mutate state or props in place. Use immutable alternatives: `.toSorted()`, `[...arr, item]`, `.filter()`, `.map()`, `.toReversed()`.

---

## 3. Semantic HTML & Zero Div-Soup

- **ZERO DIV-SOUP** for semantic components: avoid generic `<div>` wrappers where semantic elements belong.
- Use appropriate HTML5 landmarks and semantic elements:
  - `<main>` for primary page content
  - `<header>` for page/card/section headers
  - `<section>` for distinct thematic groups
  - `<article>` for self-contained items (cards, match entries, instrument panels)
  - `<dl>`, `<dt>`, `<dd>` for key-value metadata and telemetry metrics
  - `<output>` (and `aria-live="polite"` / `role="alert"`) for dynamic results, readouts, and status messages
  - `<button type="button">` for interactive controls (never clickable `<div>` or `<span>`)

---

## 4. Accessibility (A11y) & Forms

- **A11Y FORMS:** Every `<input>` and `<select>` element **must** be explicitly bound to a `<label htmlFor={id}>` using a unique ID generated via React's `useId()`.
- Interactive controls (pads, piano keys, tabs, filters, retry buttons) must be keyboard-accessible, support focus-visible outlines, and expose clear `aria-label` or `aria-pressed` states where appropriate.
- Dynamic status updates must use `<output>`, `aria-live="polite"`, or `role="alert"` for errors.

---

## 5. Effect Cleanup & Async Discipline

- **EFFECT CLEANUP:** Every `useEffect` that registers a timer (`setTimeout`, `setInterval`), global/window event listener (`keydown`, `keyup`, `resize`), `AudioContext` resource, or `fetch` request **must** return a cleanup function (`clearTimeout`, `clearInterval`, `removeEventListener`, `audioCtx.close()`).
- All async/fetch flows in `useEffect` **must** use `AbortController` (`signal`) and abort in-flight requests in the cleanup function, safely ignoring intentional `AbortError` exceptions.

---

## 6. Git & Verification Governance

- Commit in small, focused increments using Conventional Commits as specified in `TASK_DECOMPOSITION.md`.
- Always inspect `git status` and `git diff` before staging; never include unrelated files or build artifacts (`dist/`, `node_modules/`).
- Every task must pass `npm run build`, `npm run lint`, console error checks, keyboard/A11y checks, and `375px` responsive layout verification before being marked complete.
