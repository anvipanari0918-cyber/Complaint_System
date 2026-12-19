# 003 — Drop the phone menu down from the top bar

- **Status**: DONE (2026-12-19)
- **Commit**: 9c82cc3
- **Severity**: LOW
- **Category**: Physicality & origin
- **Depends on**: 002 (uses the `.drop-in` class it adds)
- **Estimated scope**: 1 file, 1 class change

## Problem

On phones, the app's menu (opened by the menu button in the navy top bar) is a full-width panel under the bar,
but it uses `pop-in`, the popover animation, which scales from 0.98 about its top-right corner. That origin is
right for the small account menu and the notifications panel, which hang from a button at the top right; for a
full-width panel it makes the whole menu seem to grow out of one corner.

```jsx
// src/frontend/src/components/AppShell.jsx:135 — current
<nav id="mobile-menu" aria-label="Main" className="pop-in border-t border-paper/15 px-5 pb-6 pt-2 lg:hidden">
```

```css
/* src/frontend/src/styles/index.css:503-516 — current */
@keyframes pop-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
.pop-in {
  animation: pop-in 180ms var(--ease-out-soft) both;
  transform-origin: top right;
}
```

## Target

The menu fades in and settles 8px down from the bar, with no scaling, in 200ms on `--ease-out-soft`
(`cubic-bezier(0.22, 1, 0.36, 1)`): the `.drop-in` class from plan 002.

```jsx
<nav id="mobile-menu" aria-label="Main" className="drop-in border-t border-paper/15 px-5 pb-6 pt-2 lg:hidden">
```

## Repo conventions to follow

- Shared motion classes live in `src/frontend/src/styles/index.css`; components only use the class names.
- Keep `.pop-in` for the account menu (`AppShell.jsx:70`) and notifications panel (`NotificationPanel.jsx:117`).

## Steps

1. Check that `.drop-in` exists in `src/frontend/src/styles/index.css` (plan 002). If it does not, STOP and do plan 002 first.
2. In `src/frontend/src/components/AppShell.jsx:135`, replace `pop-in` with `drop-in` in the `<nav id="mobile-menu">` className.

## Boundaries

- Do NOT change `.pop-in` or its other two users.
- Do NOT add a closing animation; the menu closes instantly when a link is chosen or the button is pressed again.
- If line 135 does not match (drift since 9c82cc3), STOP and report.

## Verification

- **Mechanical**: `npm run build` succeeds; `npx playwright test --trace off` reports 44 passed (the responsive tests open this menu).
- **Feel check**: in a 390px-wide window signed in as any test user, press the menu button several times:
  - the menu slides down a little from the bar evenly across its width; nothing grows from a corner;
  - at 10% speed in DevTools there is no scale, only an 8px downward move and a fade;
  - with reduced motion emulated it only fades.
- **Done when**: the phone menu uses `drop-in` and the two popovers still use `pop-in`.
