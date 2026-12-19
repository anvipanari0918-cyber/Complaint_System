# 005 — Share the animation timings as tokens

- **Status**: DONE (2026-12-19)
- **Commit**: 9c82cc3
- **Severity**: LOW
- **Category**: Cohesion & tokens
- **Depends on**: do it last (after 002 and 004, which add rules to the same file)
- **Estimated scope**: 1 file, about 30 values

## Problem

`src/frontend/src/styles/index.css` types its durations by hand: 120, 140, 160, 180, 220, 240, 260, 300, 420,
700 and 1100ms. Most are the same few intentions (colour change, press, small movement, hover lift, reveal),
written with slightly different numbers. Future changes then drift further apart, and nobody can tell which
differences are deliberate.

Current occurrences (line numbers at 9c82cc3):

```text
134-136 .card-lift            260ms translate/box-shadow/border-color
175-179 .btn                  160ms transform/background-color/border-color/box-shadow/color
212     .btn-arrow            220ms transform
265     .link                 160ms text-decoration-color
304-305 .input                160ms box-shadow/border-color
345     .check                140ms background-color
358-359 .check::after         160ms transform, 120ms opacity
402     .ledger tbody tr      140ms background-color
440-441 .js-motion .reveal    700ms opacity/transform
450-454 .reveal.card-lift     700ms + 260ms
469     .page-in              420ms
478     .page-in-fast         180ms
487-488 .toast                240ms opacity, 300ms transform
498-499 .toast.is-leaving     180ms opacity/transform
514     .pop-in               180ms
529     .draw                 1100ms (300ms delay)
597     reduced-motion fade   150ms
```

## Target

Five duration tokens next to the existing curve tokens (`index.css:47-49`), and the matching values replaced by them:

```css
/* add after --ease-in-out-strong at index.css:49 */
--dur-colour: 140ms;   /* colour and background changes on hover */
--dur-press: 160ms;    /* button press, focus rings, small transforms */
--dur-panel: 200ms;    /* popovers, menus, panels that drop in, toast exit */
--dur-lift: 260ms;     /* card lift on hover, button arrow */
--dur-reveal: 700ms;   /* landing-page reveals while scrolling */
```

Replacements:

| Current | Becomes |
| --- | --- |
| 140ms (`.check`, `.ledger tbody tr`) | `var(--dur-colour)` |
| 160ms (`.btn`, `.link`, `.input`, `.check::after` transform) | `var(--dur-press)` |
| 120ms (`.check::after` opacity) | `var(--dur-colour)` (+20ms, not noticeable) |
| 180ms (`.pop-in`, `.page-in-fast`, `.toast.is-leaving`) and 200ms (`.drop-in` from plan 002) | `var(--dur-panel)` (+20ms on the first three) |
| 220ms (`.btn-arrow`) | `var(--dur-lift)` (+40ms; the arrow follows the hover lift) |
| 260ms (`.card-lift`, `.reveal.card-lift`) | `var(--dur-lift)` |
| 700ms (`.reveal`) | `var(--dur-reveal)` |

Leave as typed numbers, because they are deliberate one-offs:
- `.toast` entrance 240ms opacity / 300ms transform (entrance slower than exit, on purpose);
- `.page-in` 420ms (landing and sign-in pages only);
- `.draw` 1100ms with a 300ms delay (hand-drawn underline, landing only);
- the 150ms fade in the reduced-motion block;
- the infinite decoration loops (`.cv-float`, `.cv-typing`, `.cv-pulse`), whose seconds-long periods are set in `components/Decor.jsx`;
- the Tailwind `duration-*` classes in JSX (charts, status track, ComplaintDetail).

## Repo conventions to follow

- Tokens live in the `@theme` block at the top of `src/frontend/src/styles/index.css` (exemplar: `--ease-out-soft` at line 47).
- Use the British spelling `colour` in token names, as the project's comments do.

## Steps

1. Add the five `--dur-*` lines after `--ease-in-out-strong` in `index.css`.
2. Replace each value listed in the Replacements table with its token, one rule at a time, keeping the property
   names and curves exactly as they are.
3. Search the file for `ms` and confirm the only remaining hand-typed durations are the ones listed under "Leave as typed numbers".

## Boundaries

- Only `src/frontend/src/styles/index.css` changes.
- Do NOT change any easing curve, property list or selector.
- Do NOT touch JSX files.
- If plan 002 or 004 has not been applied, skip the `.drop-in` / `details-in` replacements and note it.

## Verification

- **Mechanical**: `npm run build` succeeds; in the built CSS (`dist/assets/*.css`), `--dur-press` and the other
  tokens appear in `:root`; `npx playwright test --trace off` reports 44 passed.
- **Feel check**: hover and press the main buttons, hover a landing card, open the notifications panel and the
  account menu, trigger a toast (copy a tracking ID), and scroll the landing page. Nothing should feel different
  except popovers and the toast exit being very slightly calmer.
- **Done when**: every duration in `index.css` is a `--dur-*` token except the listed deliberate one-offs.
