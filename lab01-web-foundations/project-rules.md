# Project Rules

> **Mandatory Pre-Edit Rule:** Always read `project-rules.md` and `TASK_DECOMPOSITION.md` before editing any code.

## 1. Tech Stack
- Use **Vanilla HTML5**, **modern CSS**, and **ES6+ JavaScript** only.
- Do **not** use jQuery, Bootstrap, Tailwind CSS, or any external CDNs or third-party libraries.

## 2. Semantic HTML & Document Structure
- **Zero `<div>` tags** are allowed in HTML.
- Use native semantic landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, and `<dialog>`.
- Include **exactly one `<h1>`** per page.
- Keep heading levels sequential (`h1` -> `h2` -> `h3`); never skip heading levels.

## 3. JavaScript & Security Rules
- Never use `var`; use `const` and `let` instead.
- Never use deprecated keyboard APIs (`keypress` or `event.keyCode`); use `keydown` and `event.key` / `event.code`.
- Never use `innerHTML` with user input; use `textContent` or safe DOM node creation to prevent XSS.
- Never use inline event handlers (such as `onclick=...`); attach listeners in JavaScript with `addEventListener`.

## 4. CSS & Design Tokens
- Never hardcode hex colors inside component CSS rules.
- Define all colors in `:root` CSS custom properties (design tokens) and reference those variables in component styles.

## 5. Responsive Design & Mobile-First
- Build **mobile-first** styles first, then scale up with media queries.
- Verify the layout at a **`375px` viewport** with **zero horizontal scroll**.
