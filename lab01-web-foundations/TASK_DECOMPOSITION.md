# Task Decomposition & Work Breakdown Structure (WBS)

> **Note:** Read `project-rules.md` and this file before editing any code. Do not write any HTML, CSS, or JS until the plan for the target milestone is clear.

## 1. Work Breakdown Structure (WBS)

| Milestone / ID | Task Name | Scope & Deliverables (Simple English) | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **T-01** | Semantic DOM Landmarks | Build the page structure using native HTML5 landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`, `dialog`). Add a skip-to-content link and one main heading. | `0` `<div>` tags in HTML; working skip-link; exactly `1` `<h1>` per page; sequential headings (`h1 -> h2 -> h3`). |
| **T-02A** | Design Tokens & Box-Sizing Reset | Set up global `:root` CSS custom properties for colors, spacing, and typography, plus a universal `box-sizing: border-box` reset. | Zero hardcoded hex colors in component CSS rules; all colors come from `:root` tokens. |
| **T-02B** | 2D Responsive Grid & Flexbox Layout | Build mobile-first page and component layouts using CSS Grid (2D) and Flexbox (1D). | Verified at `375px` viewport with zero horizontal scroll (`scrollWidth <= innerWidth`). |
| **T-02C** | Theme Engine | Implement light/dark theme switching with persistent user preference and accessible toggle state. | Saves preference in `localStorage` under key `'theme'`; toggle button updates `aria-pressed` (`"true"` / `"false"`). |
| **T-03A** | 4-State Component: Loading Skeleton | Create the loading state UI with skeleton placeholders while async data is fetched. | Component renders `data-state="loading"` with clear visual skeleton feedback. |
| **T-03B** | 4-State Component: Live Data | Render fetched data safely into the DOM without `innerHTML` on untrusted strings. | Component transitions to `data-state="ready"` (or `"live"`) and displays live items cleanly. |
| **T-03C** | 4-State Component: Empty & Error with Retry | Handle zero-result responses and failed requests with a clear message and a working retry button. | Component handles `data-state="empty"` and `data-state="error"`, and retry triggers a fresh load without inline handlers. |
| **HW1-M1** | Accessibility: Contrast & Landmarks | Audit color contrast ratios and verify all semantic landmarks and labels are screen-reader friendly. | All text meets WCAG AA contrast; landmarks and headings follow `project-rules.md`. |
| **HW1-M2** | Accessibility: Keyboard Focus Trap Prevention | Ensure keyboard users can tab through interactive controls and exit dialogs/menus cleanly. | No keyboard focus traps; visible focus rings; `Escape` and close controls return focus properly. |
| **HW1-M3** | Security: Strict CSP & Zero Inline Handlers | Enforce a strict Content Security Policy mindset with zero inline scripts, styles, or event attributes. | Zero `onclick=` or inline JS; all events bound via `addEventListener`. |
| **HW1-M4** | Performance: Asset Optimization | Keep assets lightweight, properly sized, and fast to load without external CDNs. | No external CDNs; optimized local assets with explicit dimensions where needed. |
| **HW2-Step 1** | HTML `data-sound` Contract | Define pad/button markup using `data-key` and `data-sound` attributes for each drum or audio trigger. | Every playable pad has valid `data-key` and `data-sound` attributes. |
| **HW2-Step 2** | Polyphonic Audio Engine | Build an ES6+ audio engine that plays overlapping sounds cleanly without cutting off previous hits. | Multiple rapid or simultaneous triggers play polyphonically without clipping or blocking. |
| **HW2-Step 3** | `keydown` + `e.repeat` Throttle | Listen for `keydown` events using `event.key` / `event.code` and ignore held-key repeats (`e.repeat`). | Zero `keypress` or `event.keyCode`; holding a key down does not spam-trigger audio. |
| **HW2-Step 4** | FIFO Beat Recorder | Record played beats in a First-In, First-Out (FIFO) queue with timestamps and support playback. | Beats are recorded and replayed in exact FIFO order with accurate timing. |
| **HW3-Slice 1** | UTC ISO 8601 Drift-Free Countdown | Implement a countdown timer parsed from a UTC ISO 8601 target timestamp, computing remaining time from current system clock to avoid interval drift. | Target time uses UTC ISO 8601 format; display stays accurate over time with zero cumulative drift. |
| **HW3-Slice 2** | State-Machine Form | Build a form driven by explicit state transitions: `idle -> submitting -> success` or `error`. | Form UI and `data-state` reflect `idle`, `submitting`, `success`, and `error` cleanly. |
| **HW3-Slice 3** | Double-Submit Prevention, XSS-Safe Sanitization & `AI_FAILURE_AUDIT.md` | Disable/guard repeat submissions while `submitting`, sanitize/escape all user input safely (no `innerHTML` with user input), and document AI pitfalls in `AI_FAILURE_AUDIT.md`. | Repeat clicks during `submitting` are ignored; user input is XSS-safe; `AI_FAILURE_AUDIT.md` is complete. |

---

## 2. Component Data-Attribute & Storage Contracts

| Contract Key | Owner / Scope | Allowed / Expected Values | Purpose |
| :--- | :--- | :--- | :--- |
| `data-key` | Interactive sound pads (HW2) | Keyboard key identifier (e.g., `"a"`, `"s"`, `"d"`, or `KeyboardEvent.code` / `key`) | Maps physical keyboard presses to the matching UI pad and triggers active visual feedback. |
| `data-sound` | Interactive sound pads (HW2) | Sound identifier string (e.g., `"kick"`, `"snare"`, `"hihat"`) | Tells the polyphonic Audio Engine which sound buffer or synthesizer voice to play. |
| `data-state` | Resilient 4-state component (T-03) & Form state machine (HW3) | **T-03:** `"loading"`, `"ready"`, `"empty"`, `"error"`<br>**HW3 Form:** `"idle"`, `"submitting"`, `"success"`, `"error"` | Single source of truth for CSS styling and JS state transitions without hardcoded style toggles. |
| `localStorage` `'theme'` | Theme Engine (T-02C) | `"light"` or `"dark"` | Stores the user's selected color theme across page reloads; paired with `aria-pressed` on the theme toggle button. |
