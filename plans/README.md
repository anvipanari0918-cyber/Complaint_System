# Improvement plans

Written 2026-12-19 at commit 9c82cc3. Plan 001 comes from a taste-skill page check of the landing page
(a layout bug); plans 002-005 come from an animation audit of the whole frontend (`src/frontend/`).
Each plan is self-contained: give one plan file to any agent or follow it by hand.

*Superseded 2026-12-22:* the whole look was replaced by a standard college ERP design (report §5.3.1), which removed
the landing hero, decorations and most of the motion these plans tuned. They are kept as a record only.

| # | Title | Severity | Status |
| --- | --- | --- | --- |
| 001 | [Stop the landing hero running off phone screens](001-hero-phone-overflow.md) | HIGH | DONE |
| 002 | [Give the admin "Add" form panels a short entrance](002-admin-form-panel-entrance.md) | LOW | DONE |
| 003 | [Drop the phone menu down from the top bar](003-phone-menu-entrance.md) | LOW | DONE |
| 004 | [Match the "+" turn to the section it opens](004-action-section-toggle.md) | LOW | DONE |
| 005 | [Share the animation timings as tokens](005-duration-tokens.md) | LOW | DONE |

## Result (2026-12-19)

All five applied. Build passes, 44/44 browser tests pass, and the decoration check shows no overlap or sideways
scrolling at five widths. At 320px the hero paragraph now ends 20px from the edge (it ran 73px past it).
Plan 001's step 4 was needed: the shared `StatusTrack` labels were cut with "…" at 320px; they now wrap
whole words (`components/status.jsx`), and the landing preview card uses 16px side padding below 360px so
"Submitted" fits on one line.

## Order and dependencies

1. **001** first: it is the only visible bug.
2. **002** before **003**: 003 uses the `.drop-in` class that 002 adds.
3. **004** any time.
4. **005** last: it replaces durations in rules that 002 and 004 add.

After each plan: `npm run build`, then `npx playwright test --trace off` from `src/frontend` (44 tests must pass;
start MySQL first with `service mysql start`). After 001 also run `node scripts/decor-check.js` against `npm run preview`.

## Not planned

- The animation audit found nothing high or medium severity; the motion fixes from 2026-12-19 already cover hover
  gating, press feedback, page changes, toasts, chart bars and reduced motion.
- The taste check also questioned the hero's label above the heading, the italic serif heading, the numbered
  "How it works" steps and the card hover lift. These follow the team's own design brief (CLAUDE.md, "Ice Blue +
  Tangerine"), so they are left as they are.
- Of the audit's two optional additions, the content fade for staff action sections is part of plan 004; the other,
  a small "pop" on the student's chosen rating, was not chosen.
