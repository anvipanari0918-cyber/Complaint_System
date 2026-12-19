# 001 — Stop the landing hero running off phone screens

- **Status**: DONE (2026-12-19)
- **Commit**: 9c82cc3
- **Severity**: HIGH (found by the taste-skill page check, not by the animation audit; it is a layout bug, listed first because it is the most visible problem)
- **Category**: Layout / responsiveness
- **Estimated scope**: 1 file, 2 class changes

## Problem

On every phone width the hero's text column is 373px wide, even when the screen is 320px or 390px wide.
The opening paragraph ("Raise a complaint in under two minutes…") therefore runs past the right edge of the
screen and is cut off (measured with Playwright: column width 373px at both 320px and 390px; paragraph's
right edge at 393px).

Cause: the hero grid has no column template below `lg`, so it uses one implicit `auto` column. Grid items
default to `min-width: auto`, so that column grows to the widest child's minimum content width. The widest
child is the dashboard preview: its four-column status track (`<ol className="grid grid-cols-4">`) plus the
card's 24px side padding cannot shrink below about 371px, so the whole column (and the text above it) is
forced to 373px.

```jsx
// src/frontend/src/pages/Landing.jsx:155 — current
<div className="relative z-10 mx-auto grid max-w-6xl gap-16 px-5 pb-20 pt-16 md:px-8 md:pt-24 lg:grid-cols-12 lg:gap-10 lg:pb-28">
  <div className="lg:col-span-7 lg:pr-4">
  …
  <div className="page-in lg:col-span-5 lg:pt-4" style={{ animationDelay: "200ms" }}>
    <DashboardPreview />
```

## Target

The grid has one column that can never be wider than the screen, and both children may shrink:

```jsx
<div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-16 px-5 pb-20 pt-16 md:px-8 md:pt-24 lg:grid-cols-12 lg:gap-10 lg:pb-28">
  <div className="min-w-0 lg:col-span-7 lg:pr-4">
  …
  <div className="page-in min-w-0 lg:col-span-5 lg:pt-4" style={{ animationDelay: "200ms" }}>
```

Tailwind's `grid-cols-1` is `repeat(1, minmax(0, 1fr))`, which caps the column at the container width.

## Repo conventions to follow

- Tailwind utility classes in JSX; no new CSS for this.
- Design rules in `CLAUDE.md` (Frontend section). Do not change colours, fonts or copy.

## Steps

1. In `src/frontend/src/pages/Landing.jsx` line 155, add `grid-cols-1` after `grid` in the hero grid's className.
2. Same file, line 156: change `className="lg:col-span-7 lg:pr-4"` to `className="min-w-0 lg:col-span-7 lg:pr-4"`.
3. Same file, line 183: change `className="page-in lg:col-span-5 lg:pt-4"` to `className="page-in min-w-0 lg:col-span-5 lg:pt-4"`.
4. Check the dashboard preview at 320px. If its status-track labels ("Under review", "In progress") or the
   badges in the two list rows now overflow their card, let the labels wrap (they are in `DashboardPreview`
   in the same file); do not shrink the type below 12px.

## Boundaries

- Do NOT touch any file except `src/frontend/src/pages/Landing.jsx`.
- Do NOT change the desktop layout (`lg:` classes stay as they are).
- Do NOT change wording, colours or the decorations.
- If the lines quoted above do not match the file (drift since 9c82cc3), STOP and report.

## Verification

- **Mechanical**: from `src/frontend`, `npm run build` succeeds; `npx playwright test --trace off` reports 44 passed
  (MySQL must be running: `service mysql start`). Then `npm run preview` and `node scripts/decor-check.js`
  shows `overflowX: false` at every width and no console errors.
- **Measure**: at 320px and 390px wide, the hero paragraph's right edge is at most the screen width minus 20px.
- **Feel check**: open the landing page at 320px, 390px and 768px; every line of the paragraph is fully visible
  with equal margins left and right; the dashboard preview fits inside the screen.
- **Done when**: no text in the hero touches or crosses the right edge at 320px.
