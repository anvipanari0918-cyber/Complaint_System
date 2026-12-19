# 002 — Give the admin "Add" form panels a short entrance

- **Status**: DONE (2026-12-19)
- **Commit**: 9c82cc3
- **Severity**: LOW
- **Category**: Easing & duration / Purpose & frequency
- **Estimated scope**: 3 files, about 20 lines

## Problem

The admin's "Add category" and "Add staff account" buttons open a form panel. The panel uses `page-in`, the
landing page's 420ms rise of 6px. That entrance is meant for a page the visitor sees once; here the admin
opens and closes the panel repeatedly, so 420ms feels slow, and the panel rises *up* although it opens
*below* the button that called it.

```jsx
// src/frontend/src/pages/admin/AdminCategories.jsx:165 — current
<section className="surface page-in mb-14 p-6 md:p-10" aria-labelledby="newcat-h">
// src/frontend/src/pages/admin/AdminUsers.jsx:94 — current
<section className="surface page-in mb-14 p-6 md:p-10" aria-labelledby="create-h">
```

```css
/* src/frontend/src/styles/index.css:458-470 — current */
@keyframes page-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
.page-in {
  animation: page-in 420ms var(--ease-out-soft) both;
}
```

## Target

A new shared class `.drop-in`: the panel fades in and settles down 8px from its trigger, in 200ms on the site's
own ease-out curve. Closing stays instant (the panel unmounts), which is correct for a panel opened often.

```css
/* target, in src/frontend/src/styles/index.css after the .page-in-fast block (line 479) */
/* A panel that opens below its trigger (admin "Add" forms, the phone menu): drops in, short. */
@keyframes drop-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}
.drop-in {
  animation: drop-in 200ms var(--ease-out-soft) both;
}
```

`--ease-out-soft` is `cubic-bezier(0.22, 1, 0.36, 1)`, defined at `index.css:47`. Do not add a new curve.

## Repo conventions to follow

- Motion lives in `src/frontend/src/styles/index.css`; curves are the tokens at lines 47-49.
- Exemplar: `.page-in-fast` (`index.css:472-479`), a keyframe plus a class, placed in the same area.
- Reduced motion is handled in the block at `index.css:588` onward: movement is removed, short fades stay.

## Steps

1. In `src/frontend/src/styles/index.css`, insert the `@keyframes drop-in` and `.drop-in` block above right after
   the `.page-in-fast { … }` rule.
2. In the same file's reduced-motion block, the selector list that currently reads
   `.page-in,\n  .page-in-fast,\n  .pop-in {` becomes `.page-in,\n  .page-in-fast,\n  .pop-in,\n  .drop-in {`
   (they all get `animation: cv-fade 150ms ease both !important;`).
3. `src/frontend/src/pages/admin/AdminCategories.jsx:165`: replace `page-in` with `drop-in` in the section's className.
4. `src/frontend/src/pages/admin/AdminUsers.jsx:94`: replace `page-in` with `drop-in` in the section's className.

## Boundaries

- Do NOT change `.page-in` itself: the landing page and the login/register pages still use it.
- Do NOT add a closing animation.
- Do NOT touch any other file.
- If the code does not match the excerpts (drift since 9c82cc3), STOP and report.

## Verification

- **Mechanical**: from `src/frontend`, `npm run build` succeeds and `npx playwright test --trace off` reports 44 passed.
- **Feel check**: sign in as an admin (test database: `admin@test.campusvoice.test`, `Test@12345`), open
  Categories and Staff, click "Add category" / "Add staff account" several times quickly:
  - the panel drops into place from just above, and is settled before you can move the pointer to it;
  - in DevTools (Animations panel, 10% speed) the motion is 8px downward with a fade, no upward movement;
  - with `prefers-reduced-motion: reduce` emulated (Rendering panel), the panel only fades.
- **Done when**: neither admin page uses `page-in`, and `.drop-in` is in the reduced-motion list.
