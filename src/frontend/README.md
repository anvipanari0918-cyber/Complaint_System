# CampusVoice web app

React 19 + React Router 7 + Tailwind CSS 4, built with Vite 8. Design and pages: report §5.3.

## Run it

The backend must be running first (`src/backend/`, `npm run dev`, port 4000).

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
```

Demo logins are listed on the login page when `VITE_SHOW_DEMO_LOGINS=true` (password `Demo@12345`).

## Design

Ice Blue + Tangerine design tokens are in `src/styles/index.css`; rules in the root `CLAUDE.md` and report §5.3.1.

## Build

```bash
npm run build        # output in dist/
npm run preview      # serves dist/ on http://localhost:4173
```

## Browser tests

```bash
npm run test:e2e
```

Playwright starts the API on port 4100 with the test database (`campusvoice_test`), resets and seeds
it, starts Vite on port 5174, and runs the tests below. Email confirmation is on, and emails are written
to `test-mail/`, where the tests read them and follow their links.

| File | What it checks |
| --- | --- |
| `e2e/journey.spec.js` | Register and confirm email, raise a complaint with a photo, staff resolves it, student is notified; anonymity; assignment; access control; rating; reports and CSV/PDF downloads; deadlines; password reset |
| `e2e/a11y.spec.js` | axe-core (WCAG 2.1 A/AA) on 17 pages; background decorations (hidden, not clickable, still under reduced motion); skip link, focus outline, keyboard use of the notification panel |
| `e2e/responsive.spec.js` | Phone-sized screen: no sideways scrolling, mobile menu |
| `e2e/testcases.spec.js` | Report test cases through the interface: missing category (TC-2), wrong file types (TC-9), escalation (TC-4), password change signs out other sessions (TC-10) |

## Checking a deployed site

```bash
node scripts/smoke-live.js https://SITE ADMIN_EMAIL ADMIN_PASSWORD          # full journey, fails on console errors
node scripts/demo-video.js [site] [folder]                                 # records the demo video (dev servers running, demo seed)
node scripts/page-timing.js https://SITE STUDENT_EMAIL STUDENT_PASSWORD out.json   # page load times (NFR-3)
```

## Layout

| Path | What it holds |
| --- | --- |
| `src/styles/index.css` | Design tokens (colours, fonts, radii) and shared component classes |
| `src/lib/` | API client, sign-in state and route guards, data hook, labels and date formatting |
| `src/components/` | Navigation shell, brand, form controls, status badges, timeline, notifications, illustrations |
| `src/pages/` | Landing, login, registration, email confirmation, password reset, complaint list and detail, profile; `student/`, `staff/`, `admin/` pages (admin includes Reports) |
| `src/components/charts.jsx` | Bar and column charts, stat tiles and table views for the Reports page |
| `e2e/` | Playwright tests |
