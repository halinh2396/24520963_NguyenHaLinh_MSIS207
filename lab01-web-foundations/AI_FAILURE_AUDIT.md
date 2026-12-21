# AI Failure Audit — Lab 01 Web Foundations

This document records 3 concrete AI-induced defects caught during code review and verification of `lab01-web-foundations/`, along with how each issue was diagnosed and fixed.

---

## 1. `setInterval` Countdown Drift & Local Timezone Mismatch

- **Defect Description:**  
  AI-generated countdown timers commonly decrement a local `seconds--` counter inside `setInterval(..., 1000)` or parse date strings without a UTC timezone suffix (e.g., `"2027-06-01T09:00:00"`). Because browser timers are throttled when tabs are backgrounded, `seconds--` drifts behind real time, and missing `Z` causes different timezones to count down to different moments.
- **Diagnostic Method:**  
  - Git diff inspection of `scripts/event-hub.js` and `pages/event-hub.html`.
  - DevTools Console verification comparing `Date.parse(section.dataset.targetUtc)` against `Date.now()` over backgrounded intervals.
- **Refactored Solution:**  
  - In [pages/event-hub.html](pages/event-hub.html), `#countdown-section` declares `data-target-utc="2027-06-01T09:00:00Z"` in UTC ISO 8601 format.
  - In [scripts/event-hub.js](scripts/event-hub.js), `initCountdown()` parses `targetMs = Date.parse(section.dataset.targetUtc || '')`, recalculates `remainingMs = Math.max(0, targetMs - Date.now())` on every tick, calls `stopTimer()` (`window.clearInterval(timerId)`) when `remainingMs <= 0`, and cleans up on `pagehide`.

---

## 2. `innerHTML` XSS Risk in Dynamic Feedback & Status Rendering

- **Defect Description:**  
  AI assistants frequently build dynamic lists or form confirmation banners using template strings assigned to `.innerHTML`. If user-supplied fields (`fullName`, `email`) or external data contain `<script>` or event-handler markup, `.innerHTML` creates a Cross-Site Scripting (XSS) vulnerability and violates strict CSP rules.
- **Diagnostic Method:**  
  - Git diff inspection and automated regex scan across `scripts/*.js` for `.innerHTML` and `on[a-z]+=` attributes.
  - DevTools Console testing with HTML-like characters (`<img src=x onerror=alert(1)>`) and control characters in `#hub-form`.
- **Refactored Solution:**  
  - In [scripts/status-panel.js](scripts/status-panel.js), `renderLive()`, `renderEmpty()`, and `renderError()` build DOM nodes strictly with `document.createElement()`, `textContent`, and `replaceChildren()`.
  - In [scripts/event-hub.js](scripts/event-hub.js), `sanitizeInput()` strips control characters (`[\u0000-\u001F\u007F]`) and trims whitespace, while `initRegistrationForm()` renders confirmation messages using `document.createElement()`, `document.createTextNode()`, `textContent`, and `replaceChildren()`, with zero `innerHTML` usage and a double-submit guard (`if (formState === FORM_STATES.SUBMITTING) return;` plus `submitBtn.disabled = true`).

---

## 3. Missing `event.repeat` Guard & `<div>` Overuse in Semantic Structure

- **Defect Description:**  
  AI-generated keyboard drum kits often use deprecated `keypress` / `event.keyCode` and omit `e.repeat` checks, causing held keys to spam-trigger overlapping audio. Similarly, AI-generated HTML layouts default to nested `<div>` wrappers instead of native HTML5 landmarks, breaking screen-reader navigation and heading hierarchy.
- **Diagnostic Method:**  
  - Accessibility tree and DOM inspection across `index.html`, `pages/drum-kit.html`, and `pages/event-hub.html` (verifying `0` `<div>` tags, `1` `<h1>`, and sequential `h1 -> h2 -> h3`).
  - `375px` responsive viewport check in DevTools and keyboard hold test on `#drum-kit`.
- **Refactored Solution:**  
  - In [scripts/drum-kit.js](scripts/drum-kit.js), `initDrumKit()` uses `window.addEventListener('keydown', (e) => { if (e.repeat) return; playSound(e.key); })` with `new Audio(soundSrc)` tracked in `activeVoices` (`Set`) for clean polyphony and zero `keypress`/`keyCode` usage.
  - In [index.html](index.html) (as well as `pages/drum-kit.html` and `pages/event-hub.html`), all layout wrappers use native landmarks (`<header role="banner">`, `<nav role="navigation">`, `<main role="main">`, `<section>`, `<article>`, `<footer role="contentinfo">`, `<dialog>`) with zero `<div>` tags and an accessible `.skip-link`.
