# 004 — Match the "+" turn to the section it opens

- **Status**: DONE (2026-12-19)
- **Commit**: 9c82cc3
- **Severity**: LOW
- **Category**: Easing & duration / Missed opportunity
- **Estimated scope**: 2 files, about 12 lines

## Problem

On a complaint's page, staff open action sections (Change status, Add remark and others) by clicking a heading
with a "+". The "+" turns into a "×" over 300ms with Tailwind's default curve, but the section's content appears
in one jump. The eye follows the slow sign while the content has already arrived, so the two feel unrelated.
Staff open these sections many times a day, so the sign should be quick.

```jsx
// src/frontend/src/pages/ComplaintDetail.jsx:38-49 — current
function ActionBlock({ title, children, defaultOpen = false }) {
  return (
    <details className="group border-t border-line py-5 first:border-t-0 first:pt-0" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-xl leading-none text-navy-soft transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="pt-5">{children}</div>
    </details>
  );
}
```

## Target

- The "+" turns in 200ms on the site's ease-out curve `--ease-out-soft` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- When a section opens, its content fades in over 180ms (the existing `cv-fade` keyframe used by `.page-in-fast`).
  Closing stays instant (the browser hides `<details>` content at once), which is right for something used often.

```jsx
<span className="text-xl leading-none text-navy-soft transition-transform duration-200 ease-[var(--ease-out-soft)] group-open:rotate-45" aria-hidden="true">
…
<div className="details-in pt-5">{children}</div>
```

```css
/* target, in src/frontend/src/styles/index.css after the .page-in-fast rule */
/* Content of an opened <details> section fades in; closing is instant. */
details[open] > .details-in {
  animation: cv-fade 180ms ease both;
}
```

## Repo conventions to follow

- Tailwind arbitrary easing with a CSS variable is already used: `ease-[var(--ease-in-out-strong)]` in
  `src/frontend/src/components/status.jsx:155`. Use the same form with `--ease-out-soft`.
- `@keyframes cv-fade` already exists at `index.css:472`; reuse it, do not add a new keyframe.

## Steps

1. In `src/frontend/src/pages/ComplaintDetail.jsx` (the `ActionBlock` function, about line 42), change
   `transition-transform duration-300 group-open:rotate-45` to
   `transition-transform duration-200 ease-[var(--ease-out-soft)] group-open:rotate-45`.
2. Same function: change `<div className="pt-5">{children}</div>` to `<div className="details-in pt-5">{children}</div>`.
3. In `src/frontend/src/styles/index.css`, add the `details[open] > .details-in` rule above right after the `.page-in-fast` rule.
4. Reduced motion needs no change: this is a fade only, and fades are kept for reduced motion on this site.

## Boundaries

- Only `ActionBlock` in `ComplaintDetail.jsx` and `index.css` change.
- Do NOT animate the height of the section (it would animate layout on every frame) and do NOT add a closing animation.
- If the excerpt does not match (drift since 9c82cc3), STOP and report.

## Verification

- **Mechanical**: `npm run build` succeeds; `npx playwright test --trace off` reports 44 passed.
- **Feel check**: sign in as `warden@test.campusvoice.test` (`Test@12345`) on the test database, open a complaint,
  and open and close each action section several times:
  - the sign finishes turning at about the same moment the content has faded in;
  - clicking fast never leaves the content invisible or half-faded once the section is open;
  - at 10% speed in DevTools the content only fades (no movement).
- **Done when**: the sign uses 200ms on `--ease-out-soft` and opened content carries `details-in`.
