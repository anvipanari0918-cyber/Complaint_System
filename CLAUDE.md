# CampusVoice: Online Student Complaint & Grievance Tracking System

College project. CampusVoice is an independent complaint website (not branded for any one institute; decided 2026-12-11).
Students submit complaints online, track their status and get updates from the college administration, in place of reporting them verbally to teachers or staff.

## Folder layout

| Path | What it holds |
| --- | --- |
| `CLAUDE.md` | This file: context and working rules for Claude |
| `PROJECT_PLAN.md` | Phases, timeline, milestones, deliverables |
| `TODO.md` | Live task checklist; the single source of truth for progress |
| `literature-review/literature_review.md` | Literature review: 21 papers, 2019–2025 |
| `docs/project-info.typ` | Student names, guide, college: shared by report and synopsis |
| `docs/synopsis.typ` | Project synopsis (Phase 1, Milestone M1) |
| `docs/srs.typ` | Standalone SRS built from report Chapter 3 (Phase 2, Milestone M2) |
| `docs/report.typ` | Main Typst file for the project report |
| `docs/template.typ` | Report styling (page, fonts, headings); edit layout here only |
| `docs/chapters/*.typ` | One file per report chapter |
| `docs/chapters/references-list.typ` | IEEE reference list used by report and synopsis |
| `docs/figures/` | Diagrams (SVG/PNG) used in the report; run `docs/figures/build.sh` after editing `docs/figures/src/` |
| `design/schema.prisma` | Database schema (validated); `src/backend/prisma/schema.prisma` must stay identical |
| `design/api.md` | REST API design: endpoints, roles, jobs, error format |
| `src/backend/` | REST API: Node.js + Express + Prisma (Phase 4); see `src/backend/README.md` |
| `src/frontend/` | Web app: React + Vite + Tailwind (Phase 5); see `src/frontend/README.md` |
| `docs/figures/screens/` | Screenshots for report §5.3 (demo data) |
| `docs/test-results/` | Raw load-test and page-timing results used in report §6.6 (real runs only) |
| `docs/viva-prep.md` | Viva questions and answers, live demo plan |
| `docs/demo/` | Demo video recorded 2026-12-15 with demonstration data (since removed); re-record by screen recording real use |
| `ml/` | SVM complaint classifier prototype on a public dataset (report §8.4); `download_data.py`, `train_svm.py` (v1 TF-IDF and v2 embedding SVMs), `improve_svm.py` (variant comparison), `synthetic_test.py` + `synthetic/` (AI-written training data, labelled synthetic; added to the department model's training data only, never to test data), `features.py`, `predict.py`, `tests/` (pytest), `collect/` (Google Form kit for real complaints; responses in `collect/collected/` are git-ignored) |
| `uat/` | User acceptance testing kit: plan, questionnaire, observation sheet, `score.js` (report §6.5) |
| `README.md`, `run_campusvoice.bat`, `run_campusvoice.sh`, `scripts/run-campusvoice.mjs` | Run on a laptop ("How to run on Windows" in README): first run copies `.env.example` to `src/backend/.env` with `FILL_IN` for the MySQL password and admin login (JWT secret generated, email confirmation off, mail saved to files) and stops; then checks MySQL, installs packages when `package-lock.json` changes, migrates, sets up, checks ports 4000/5173, starts both servers and opens the browser |
| `Dockerfile`, `docker-compose.yml`, `.env.production.example`, `DEPLOY.md` | Production build and deployment (report §5.6, §6.8) |

## Working rules for Claude

1. **Start every session by reading `TODO.md` and `PROJECT_PLAN.md`.** Find the current phase
   and the next unchecked task.
2. **Keep `TODO.md` current.** Tick a task (`- [x]`) as soon as it is done, add new tasks
   under the right phase as they come up, and update the "Last updated" line and the
   progress table at the top.
3. **Update the report as the project moves.** Whenever a phase produces something
   (requirements, diagrams, code, test results), write it into the matching chapter in
   `docs/chapters/`. Replace the `#todo[...]` placeholders; never leave a finished section
   as a placeholder.
4. **Keep the report easy to convert later** (to Word or PDF via another tool):
   - Content goes in `docs/chapters/`, styling only in `docs/template.typ`.
   - Use plain headings, paragraphs, lists, `#table` and `#figure`. No custom layout
     tricks inside chapters.
   - Every figure and table gets a caption and a label (`<fig:usecase>`, `<tab:modules>`).
   - References are numbered IEEE style in `docs/chapters/references-list.typ`, matching the
     literature review numbering. New sources are appended with the next number.
5. **Compile after editing:** `typst compile` each of `docs/report.typ`, `docs/synopsis.typ` and `docs/srs.typ`.
   With only the Python package: `python -c "import typst; typst.compile('docs/report.typ', output='docs/report.pdf')"`.
   Fix any errors before finishing.
6. **Log decisions.** When a design or tech choice is made, add it to the Decision log
   in `PROJECT_PLAN.md` with the date.
7. Placeholders for student names, roll numbers, guide, college and university are in
   `docs/project-info.typ`. Ask the user for them; never invent them.

## Project summary

- **Users:** Student and Admin (the grievance cell, which resolves every complaint). The staff role was removed
  on 2026-12-21: no staff login, pages or accounts. `STAFF` stays in the schema enum only so old rows load; such
  accounts are refused at login (403) and on every request (401). `categories.staff_id` / `staffId` keep their
  names and mean "responsible grievance cell member" (an active admin).
- **Core features:** online complaint form with category and attachment, unique complaint
  ID, status tracking (Submitted → Under Review → In Progress → Resolved / Rejected),
  notifications on every status change, anonymous complaints, auto-escalation after a
  set number of days, feedback rating after resolution, admin dashboard and reports.
- **Future scope:** automatic complaint classification (SVM / BERT), mobile app.
- **Complaint categories:** Academics, Hostel, Infrastructure, Library, Canteen,
  Transport, Ragging/Harassment, Examinations, Fees, Other.

## Tech stack (recommended in Phase 2, report §3.9; awaiting team confirmation)

- Frontend: React 19 + React Router 7, Vite 8, Tailwind CSS 4
- Backend: Node.js 22 LTS + Express (REST API)
- Database: MySQL 8.4 (Prisma ORM)
- Auth: JWT with role-based access (student / admin)
- Notifications: email via Nodemailer, plus in-app notifications
- Scheduled jobs: node-cron; PDF export: PDFKit 0.20 (0.21 is ES-module-only and breaks Jest)
- Charts: own HTML/CSS components (`src/frontend/src/components/charts.jsx`), not Chart.js
- Testing: Jest + Supertest (API), Playwright (UI)

## Conventions

- Branches: `main` (stable), `feature/<name>`.
- Commit messages: imperative, short (`Add complaint status API`).
- Dates in all docs: `YYYY-MM-DD`.

## Requirements reference

The requirements are fixed in report Chapter 3 (`docs/chapters/03-system-analysis.typ`). The team chose
not to run a survey (2026-12-11): requirements rest on the literature review and the AICTE 2019 / UGC 2023
grievance regulations (§3.1), and are checked by guide review and user acceptance testing (§6.5).
IDs: FR-1 to FR-34 (functional, MoSCoW priority; FR-20 and FR-33 removed 2026-12-21), BR-1 to BR-8 (business rules), NFR-1 to NFR-12
(non-functional). Build and test against these IDs, and cite them in commit messages and
test cases (e.g. `Add escalation job (FR-28, BR-3)`). If a requirement changes, edit
Chapter 3 first, add a row to the SRS version table in `docs/srs.typ`, and log the change.

## Design reference (Phase 3)

Build to the design in report Chapter 4: `design/schema.prisma` (11 tables) and `design/api.md`
(endpoints, roles, scheduled jobs, error codes). If the implementation needs a schema or API
change, update the design files and Chapter 4 first, rebuild figures with
`docs/figures/build.sh`, and log the change in `PROJECT_PLAN.md`.

## Backend (Phase 4)

- Run from `src/backend/`: `npm run dev` (API on http://localhost:4000/api/v1), `npm test` (Jest + Supertest).
- Layers: `routes/` (HTTP, validation with zod) → `services/` (business rules) → Prisma. Keep business
  rules in `services/`; the status table lives only in `services/workflow.js`.
- Every response with complaint data goes through `services/serialize.js`, which hides the student
  on anonymous complaints (BR-5) and internal notes from students (FR-19). Do not bypass it.
- Complaints are looked up by code; refuse access with 404, not 403 (NFR-5).
- Schema change: edit `design/schema.prisma` and Chapter 4 first, copy the schema to
  `src/backend/prisma/schema.prisma`, then `npm run db:migrate -- --name <change>`.
- Tests use only the `campusvoice_test` database (`.env.test`), cleared by `scripts/reset-test-db.js`,
  which refuses any other database. Never run `prisma migrate reset` or other destructive database
  commands without the user's explicit consent.
- MySQL may be stopped after the container restarts: `service mysql start`.
- Always run tests with `npm test` (runs suites one after another); plain `npx jest` runs them in parallel on the
  shared test database and fails.
- Jobs (`src/jobs/`, Phase 6): escalation 06:00, auto-close 06:15, reminders 09:00, emails every minute (IST);
  off in tests; run one with `node scripts/run-job.js <name>`. Jobs must stay idempotent (conditional updates).
- Email: `SMTP_URL` for real sending; otherwise emails are JSON files in `tmp-mail/` (tests: in memory).
  Notifications are emailed by the outbox job, never inside the request.
- **No sample data (decided 2026-12-16):** development and live databases hold only real users and complaints.
  `npm run setup` adds categories, deadlines and the first admin (made responsible for every category except Other);
  more grievance cell members are added by an admin, students register.
  Test fixtures (`prisma/test-seed.js`, `@test.campusvoice.test`, password `Test@12345`) are only for the browser
  tests and refuse any database except `campusvoice_test`. Never add demo accounts, demo complaints or demo logins.
- Every new endpoint or rule gets a test naming its requirement ID. After a run, put the real
  counts in report §6.2 (API) and §6.3 (browser) (never estimate them).
- `.env` holds secrets and is git-ignored; only `.env.example` and the test-only `.env.test` are committed.
- `src/db.js` loads `config` first so `NODE_ENV=test` always means the test database; keep it that way. Scripts
  that touch a database: set `NODE_ENV=test` for the test database, and check with `SELECT DATABASE()` if unsure.
- Sessions: the JWT carries `ver` = `users.token_version`; password change or reset raises it (other sessions end).
- Login limit: `makeLoginLimiters()` in `routes/auth.js`, per account+address (10) and per address (100); skipped
  under `NODE_ENV=test` except in `tests/login-limit.test.js`.
- Production (Phase 7): `STATIC_DIR` makes the API serve the built web app; gzip is on. `npm run start:prod`
  applies migrations then starts; `npm run setup:prod` creates categories, deadlines and the first admin (no demo
  data). Categories and deadlines live in `prisma/config-data.js` (shared with the test fixtures).
- Performance: `node scripts/load-test.js <site> <admin email> <password> [--rate 100]` only against a test
  deployment; keep chosen result files in `docs/test-results/` and report them unchanged.
- Prisma CLI libraries `deepmerge-ts` and `effect` are pinned through `overrides` in `package.json` (npm audit).

## Frontend (Phase 5)

- Run from `src/frontend/`: `npm run dev` (http://localhost:5173, forwards `/api` to the backend on port 4000),
  `npm run build`, `npm run test:e2e` (Playwright; starts its own API on port 4100 with the test database).
- **Design rules: "Ice Blue + Tangerine" (report §5.3.1, decided 2026-12-11); keep every page consistent:**
  - Colours only from the tokens in `src/styles/index.css`: `ice` (main background), `paper` (soft white cards,
    forms, statistics, panels), `navy` (text, navigation bar, borders), `navy-soft` (secondary text), `tangerine`
    (primary buttons, important actions, highlights only), `mist` (muted blue, secondary accent), `sage` (success),
    `apricot` (warning), `blush` (rejected), `fog` (closed/withdrawn), `danger` (error text). No other colours.
  - Tangerine and mist are never text on light backgrounds (1.5:1 / 1.8:1): use them as fills behind navy text.
    On navy surfaces add the `on-navy` class (focus ring and links switch to light colours).
  - Status badge colours live only in `components/status.jsx` (Pending tangerine, In progress mist, Escalated
    apricot, Resolved sage, Rejected blush, Withdrawn fog); every status keeps its own mark and label.
  - Headings `font-display` (Instrument Serif, large); everything else Inter.
  - Use the shared pieces: `.btn-primary/.btn-secondary/.btn-quiet` (pill buttons), `TextField/TextArea/Select/Checkbox`
    (labels, hints and errors are wired for screen readers), `StatusBadge`, `StatusTrack`, `Timeline`,
    `PageHeader`, `EmptyState`, `.ledger` tables, `.surface` cards, `useToast()` for confirmations.
  - Soft gradients and shadows are allowed but restrained; no Bootstrap look, no bright colours outside the palette.
    Glass (`.cv-glass`) only on a few decorative bubbles. Motion must respect reduced-motion (`.reveal`, `.page-in`;
    infinite animations get `animation: none` there, see index.css).
  - Background decorations (question marks, chat bubbles) only through `components/Decor.jsx`: aria-hidden,
    pointer-events none, z-0 behind content, placed in empty margins; never over text, buttons or cards
    (check with `node scripts/decor-check.js` in `src/frontend/` against `npm run preview`). Keep them sparse.
  - Hover: `.card-lift` for cards, `.btn-arrow` for arrows in buttons. Line icons only where they add meaning.
  - Motion rules (UI review 2026-12-19): custom hover effects only inside `@media (hover: hover) and (pointer: fine)`;
    buttons press to `scale(0.97)`; app pages use `.page-in-fast` (180ms fade), the landing page `.page-in`; toasts use
    CSS transitions (`.toast`, `.is-leaving`) and pause on hover or a hidden tab; animate only transform, opacity or
    clip-path (chart bars use clip-path, not width/height), moving elements get `.cv-move`; never grow from `scale(0)`;
    reduced motion removes movement but keeps short fades. Panels that open below their trigger (admin "Add"
    forms, the phone menu) use `.drop-in`; opened `<details>` content uses `.details-in`. Durations come from the
    `--dur-*` tokens in index.css (colour, press, panel, lift, reveal); typed numbers only for listed one-offs.
  - Improvement plans live in `plans/` (status table in `plans/README.md`).
- `e2e/testcases.spec.js` runs the report's test cases (§6.4) through the interface. `scripts/smoke-live.js`
  checks a deployed site; `scripts/page-timing.js` measures page loads (report §6.6).
- In tests, wait for the new page's heading before typing after a link click (pages share field labels).
- Every new page gets an entry in `e2e/a11y.spec.js` (axe must find no serious problems) and, if it has
  a layout of its own, in `e2e/responsive.spec.js`.
- The brand is the CampusVoice mark in `components/Brand.jsx`; no institute logo or name in the app.

## Data integrity

Never invent interview, survey, user-testing, test or performance results for the report. Results in
Chapters 3, 6 and 7 must come from real runs or real respondents. Synthetic data may be
used for testing and demos only, and must be labelled as synthetic.

