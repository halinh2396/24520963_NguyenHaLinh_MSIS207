
# TASK DECOMPOSITION — ProGamer Hub

## 1. Project Overview

**Project:** ProGamer Hub — PUBG Vietnam Esports Dashboard

**Technologies:** React, Vite, JavaScript, CSS Modules, Git, GitHub.

**Objective:** Build one web application containing three in-class exercises (EX1–EX3) and three homework modules (HW1–HW3):
- EX1: Developer Profile.
- EX2: Scientist and Pioneer Directory.
- EX3: PUBG Vietnam Live Radar.
- HW1: DrumMachine — Interactive Beat & Pad Studio.
- HW2: GrandPiano88 — 88-Key Interactive Web Audio Piano.
- HW3: KraftonPubgVnArena — PUBG Vietnam Esports Arena Hub.

## 2. Task Breakdown

### EX1 — Developer Profile

- Create reusable DeveloperCard and SkillBadge components.
- Use semantic HTML and avoid div elements in DeveloperCard.jsx.
- Display developer information, metrics, avatar, and skills.
- Use CSS Modules and responsive CSS.
- Verify accessibility and the 375px layout.

Required commits:

1. `feat(ex1): implement semantic DeveloperCard and SkillBadge`
2. `style(ex1): add responsive 375px CSS module`

### EX2 — Scientist and Pioneer Directory

- Normalize smartPeople data with stable IDs.
- Implement case-insensitive name search.
- Implement minimum-IQ filtering using valueAsNumber and Number.isNaN().
- Sort using immutable toSorted().
- Implement immutable deletion and Reset.
- Use useId(), labels, and an accessible live result count.
- Calculate filtered results during rendering without useEffect.

Required commits:

1. `feat(ex2): normalize smartPeople schema with stable IDs`
2. `feat(ex2): add search, IQ filter & toSorted`
3. `feat(ex2): add delete/reset & live status`

### EX3 — PUBG Live Radar

- Create PubgMatchTelemetry.
- Display CES, TE, and GE telemetry.
- Implement IDLE, LOADING, SUCCESS, and ERROR states.
- Simulate 35% packet loss.
- Use useEffect and AbortController.
- Ignore intentional AbortError exceptions.
- Display a 220px skeleton loader.
- Display connection errors using role="alert".
- Implement Reconnect Satellite retry.
- Test rapid squad switching and responsive layout.

Required commits:

1. `feat(ex3): implement PUBG VN 4-state telemetry & AbortController`
2. `feat(ex3): add skeleton UI & retry alert`

### HW1 — DrumMachine

- Build a semantic `<section>` / `<article>` DrumMachine studio with Web Audio API synthesis (`AudioContext`, zero external `http://` audio dependencies).
- Implement 9+ interactive drum pads (Kick, Snare, Hi-Hat, Clap, Tom, Rim, Crash, Ride, Perc) with pointer trigger and `keydown`/`keyup` (`e.code` / `e.key`, no `keyCode`/`keypress`).
- Add master volume control, BPM / tempo or bank selector, and mute/power toggle using `<label htmlFor={id}>` bound via `useId()`.
- Display active pad feedback and hit readout in `<output aria-live="polite">`.
- Clean up keyboard listeners, timers, and `AudioContext` resources in `useEffect` return functions.
- Style with CSS Modules and verify responsive pad grid at `375px` with zero horizontal scroll.

Required commits:

1. `feat(hw1): implement Web Audio DrumMachine & keyboard triggers`
2. `style(hw1): add accessible DrumMachine controls and 375px CSS module`

### HW2 — GrandPiano88

- Render an 88-key grand piano (`A0` to `C8`) using immutable key/frequency data (`440 * 2^((n - 49)/12)`).
- Synthesize polyphonic notes via Web Audio API oscillators/gain envelopes with smooth attack/release.
- Support mouse/pointer press-release, octave/transpose or sustain pedal toggle, and physical keyboard mapping (`e.code` / `e.key` with `useEffect` listener cleanup).
- Provide accessible form controls (waveform `<select>`, volume `<input type="range">`, sustain/label toggles) bound with `useId()` and `<label htmlFor={id}>`.
- Display currently active notes and frequency readout in `<output aria-live="polite">` and semantic `<dl>/<dt>/<dd>` metadata.
- Ensure horizontal keyboard scroll container stays contained inside the viewport at `375px` without breaking page layout.

Required commits:

1. `feat(hw2): implement 88-key GrandPiano88 data & Web Audio synth`
2. `feat(hw2): add keyboard bindings, sustain/waveform controls & a11y readout`
3. `style(hw2): add GrandPiano88 CSS module & 375px responsive layout`

### HW3 — KraftonPubgVnArena

- Build `KraftonPubgVnArena` dashboard with semantic `<main>`, `<section>`, `<article>`, `<header>`, `<dl>/<dt>/<dd>`, and `<output>` (zero div-soup).
- Manage arena state cleanly (active tournament/lobby, squad roster, match telemetry/standings) with immutable updates (`.toSorted()`, `.filter()`, spread) and derived stats computed during render (no redundant `useEffect`).
- Support interactive filtering/search and sorting (e.g., by region/tier, team name, points/kills) using `<label htmlFor={id}>` via `useId()`.
- Implement async match/feed refresh with `useEffect` + `AbortController`, 4-state UI (`IDLE`, `LOADING`, `SUCCESS`, `ERROR`), skeleton loader, and `role="alert"` retry banner.
- Style with CSS Modules matching ProGamerHub esports theme and verify `375px` mobile responsiveness.

Required commits:

1. `feat(hw3): implement KraftonPubgVnArena semantic layout & immutable standings`
2. `feat(hw3): add AbortController arena feed, filters & 375px CSS module`

## 3. Verification Plan

- Run the application using `npm run dev`.
- Run `npm run build` and `npm run lint` with zero errors/warnings.
- Audit all files against `project-rules.md` (zero banned patterns: no `class extends React.Component`, `ReactDOM.render`, `defaultProps`, `import * as React`, `keyCode`/`keypress`, `window.alert`, `http://`, redundant `useEffect`, or `.sort()`/`.push()`).
- Test every exercise (EX1–EX3) and homework module (HW1–HW3) in the browser.
- Check the browser console for errors and warnings.
- Test the layout at `375px` without horizontal page scrolling.
- Test labels (`useId()` + `htmlFor`), semantic HTML (`<main>`, `<section>`, `<article>`, `<dl>`, `<output>`), and accessible status messages (`aria-live`, `role="alert"`).
- Test rapid squad switching and request cancellation (`AbortController`) in EX3 and HW3.
- Test Web Audio synthesis, keyboard shortcuts (`keydown`/`keyup`), and `useEffect` cleanup in HW1 (`DrumMachine`) and HW2 (`GrandPiano88`).
- Capture screenshots of actual test results.
- Verify Git history using `git log --oneline --graph`.

## 4. Git Commit Policy

- Make small, task-focused commits.
- Use the exact required commit messages listed above.
- Review git status and git diff before committing.
- Do not include unrelated changes in a commit.
- Keep evidence consistent with the actual implementation.

## 5. Completion Status

Update this section only after verification.

- [ ] EX1 implemented and verified.
- [ ] EX2 implemented and verified.
- [ ] EX3 implemented and verified.
- [x] HW1 (DrumMachine) implemented and verified.
- [x] HW2 (GrandPiano88) implemented and verified.
- [x] HW3 (KraftonPubgVnArena) implemented and verified.
- [x] Required Git commits verified.
- [ ] Responsive layout tested at 375px.
- [x] Accessibility checks completed.
- [x] AI failure audit completed.
- [x] Final build and lint successful.
