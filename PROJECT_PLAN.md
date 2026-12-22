# CampusVoice: Project Plan

**Project:** CampusVoice: Online Student Complaint & Grievance Tracking System
**Domain:** Web Development / Education Technology (Grievance & Workflow Management)
**Plan start:** 2026-12-07 · **Planned finish:** 2027-04-04 (17 weeks)

> The final submission date is assumed to be early April 2027. If your college deadline
> differs, shift the phases below and update `TODO.md` to match.

## Problem statement

Students currently report complaints to teachers or college staff verbally. This makes it
hard to record complaints, follow up on them and confirm they were resolved, and there is
no transparency or accountability. CampusVoice lets students submit complaints online,
track their status in real time and receive updates from the college administration.

## Objectives

1. Let students register complaints online by category, with optional attachments and an
   anonymous option.
2. Give every complaint a unique ID and a visible status history.
3. Notify students on every status change.
4. Route complaints to the right staff member and escalate unresolved ones automatically.
5. Collect student feedback after resolution.
6. Give the administration a dashboard with complaint statistics and resolution times.

## Timeline

| # | Phase | Start | End | Weeks | Deliverables | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ideation & literature review | 2026-12-07 | 2026-12-13 | 1 | Project idea, domain, name, literature review (21 papers), synopsis | Awaiting guide approval |
| 2 | Requirements & analysis | 2026-12-14 | 2026-12-27 | 2 | SRS, feasibility study, finalized tech stack | In progress: SRS drafted |
| 3 | System design | 2026-12-28 | 2027-01-10 | 2 | Architecture, use-case, DFD, ER diagram, DB schema, UI wireframes | Done, awaiting design review |
| 4 | Setup & backend core | 2027-01-11 | 2027-01-31 | 3 | Repo, DB, auth, complaint CRUD API, status workflow | Not started |
| 5 | Frontend & user modules | 2027-02-01 | 2027-02-21 | 3 | Student, staff and admin interfaces connected to the API | Not started |
| 6 | Advanced features | 2027-02-22 | 2027-03-07 | 2 | Notifications, auto-escalation, anonymity, feedback, dashboard | Not started |
| 7 | Testing & deployment | 2027-03-08 | 2027-03-21 | 2 | Test cases, bug fixes, user testing, deployed demo | Not started |
| 8 | Report & presentation | 2027-03-22 | 2027-04-04 | 2 | Final report (PDF), slides, demo video, viva preparation | Not started |

## Milestones

| Milestone | Target date | Evidence |
| --- | --- | --- |
| M1: Synopsis & literature review approved | 2026-12-13 | `docs/synopsis.pdf`, literature review |
| M2: SRS approved by guide | 2026-12-27 | `docs/srs.pdf` (= report Chapter 3) |
| M3: Design review | 2027-01-10 | Report Chapter 4, `design/schema.prisma`, `design/api.md` |
| M4: Working backend API | 2027-01-31 | API tests passing |
| M5: End-to-end complaint flow working | 2027-02-21 | Student files → staff resolves → student sees update |
| M6: Feature complete | 2027-03-07 | All modules in `TODO.md` ticked |
| M7: Tested and deployed | 2027-03-21 | Test report (Chapter 6), live URL; Docker deployment tested locally 2026-12-12 |
| M8: Final submission | 2027-04-04 | Report PDF, slides, source code |

## Modules

| Module | Main features |
| --- | --- |
| Authentication | Register, login, roles (student / staff / admin), password reset |
| Student | Submit complaint, upload attachment, anonymous option, track status, view history, give feedback |
| Staff | View assigned complaints, change status, add remarks, escalate |
| Admin | Assign complaints, manage users and categories, set escalation rules, dashboard and reports |
| Notifications | Email and in-app alert on every status change |
| Escalation | Daily job escalates complaints past their deadline to a higher authority |
| Reports | Complaints by category and status, average resolution time, export to CSV/PDF |

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Scope creep (ML classification, mobile app) | Delays core features | Keep both as future scope; build only after M6 |
| Email delivery blocked on college network | Notifications fail | Keep in-app notifications as the primary channel |
| Team members unavailable near exams | Missed milestones | One-week buffer built into phases 7–8 |
| Report left to the end | Rushed documentation | Update `docs/` at the end of every phase |

## Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-10 | Project name: CampusVoice | Short, memorable, fits the purpose |
| 2026-12-10 | Literature review limited to 2019–2025 papers | Requirement: last 5–7 years |
| 2026-12-10 | Proposed stack: React + Node/Express + MySQL | Common, well documented, free hosting options; to be confirmed in Phase 2 |
| 2026-12-10 | Synopsis written; project details and reference list shared between synopsis and report | One place to edit names and references |
| 2026-12-10 | Tech stack recommended: React + Node.js/Express + MySQL (Prisma) | One language end to end; suits live status and notifications; relational data. Compared with Laravel and Django in report §3.8. Team to confirm |
| 2026-12-10 | Default deadlines: High 2 days, Medium 5, Low 7; Ragging/Harassment always High and sent to admin | Draft business rule BR-3/BR-4; confirm with guide |
| 2026-12-10 | Anonymous complaints stay linked to the student account but identity is hidden from all staff pages and reports | Students can still track them; open question whether the grievance cell may ever see identity (BR-5) |
| 2026-12-10 | SRS generated from report Chapter 3 (`docs/srs.typ`) | One source, no drift between SRS and report |
| 2026-12-10 | Interview data must come from real respondents; synthetic dataset kept only for testing the analysis script | Fabricated findings would be academic misconduct |
| 2026-12-10 | Added status WITHDRAWN (FR-16) to BR-2; closure stored as `closed_at`, not a status | Keeps the status list short; BR-7 handled by a daily job |
| 2026-12-10 | Diagrams drawn as Graphviz sources (`docs/figures/src/*.dot`), wireframes in Typst; `docs/figures/build.sh` exports SVG + PNG | Editable text sources; PNG copies for Word/slides |
| 2026-12-10 | Complaints addressed in the API by public code (CV-YYYY-NNNNNN), never by database id; other students' complaints return 404 | Privacy (NFR-5) |
| 2026-12-10 | Backend versions pinned: Node.js 22, Express 5.3, Prisma 6.19, zod 4, Jest 30 | Exact versions so all team members install the same packages |
| 2026-12-10 | Stayed on Prisma 6.19 rather than Prisma 7 | Prisma 7 changes configuration and database drivers. `npm audit` reports 4 high-severity advisories in packages used by the Prisma command-line tool (`deepmerge-ts`, `effect`), which runs at migration time, not while serving requests; fixing needs Prisma 7. Re-check in Phase 7 |
| 2026-12-10 | Local development on MySQL 8.0 (the version available on the build machine); deployment target stays MySQL 8.4 LTS | The schema uses no 8.4-only features |
| 2026-12-10 | Tests apply migrations with `prisma migrate deploy` and clear tables themselves; helpers refuse any database except `campusvoice_test` | Non-destructive setup; protects the development database |
| 2026-12-10 | Complaint counter updated with one `INSERT … ON DUPLICATE KEY UPDATE` statement, with retry on deadlock | Prisma `upsert` gave duplicate-key errors when complaints arrived at the same moment (found by test) |
| 2026-12-10 | Added `GET /health` and error code `TOO_MANY_ATTEMPTS` (HTTP 429) for the login limit to the API | Deployment health check; NFR-4 |
| 2026-12-10 | Corrected the table count in the design from 12 to 11 | Counting error in Phase 3 text; the table list and schema always had 11 |
| 2026-12-11 | The project is for Vishwakarma Institute of Technology, Pune; college and city filled in `docs/project-info.typ` | Stated by the team in the Phase 5 brief |
| 2026-12-11 | Visual design: powder blue / vanilla cream / cherry red (60-30-10), deep blue text, DM Serif Display + Plus Jakarta Sans, editorial layout | Team brief; all text colours checked at 4.5:1 or more (report §5.3.1) |
| 2026-12-11 | Official logo not drawn or downloaded; the file is supplied by the institute in `src/frontend/public/brand/`, text fallback until then | Keeps the logo exact and avoids using an unofficial copy |
| 2026-12-11 | Fonts bundled with the app (Fontsource), no external font service | Works on the campus network; no third-party requests |
| 2026-12-11 | React Router 7 rather than 8 | Version 7 is the one the team is most likely to find tutorials for; no feature of 8 is needed |
| 2026-12-11 | In-app notifications built in Phase 5 instead of Phase 6 | The notification panel is part of the interface; email stays in Phase 6 |
| 2026-12-11 | Login limit counts failed attempts only | Many students share one campus internet address; counting successful logins would lock them out |
| 2026-12-11 | Sign-in token kept in browser storage; HTTP-only cookie listed as future work | Simple and works with protected downloads; risk kept low by no third-party scripts (report §5.3.5) |
| 2026-12-11 | Browser tests pinned to Playwright 1.63 | Matches the Chromium build installed on the build machine |
| 2026-12-11 | Test-database reset moved to `src/backend/scripts/reset-test-db.js`, shared by API and browser tests; refuses any database except `campusvoice_test` | One guarded place that deletes data |
| 2026-12-11 | No requirements survey; requirements based on the literature review and the AICTE 2019 and UGC 2023 student-grievance regulations (report §3.1). Questionnaire, analysis script and synthetic data removed; questionnaire appendix dropped (appendices relettered A–B) | Team decision. Requirements are checked by guide review (M2) and user acceptance testing in Phase 7 |
| 2026-12-11 | Emails sent by a job that runs every minute and picks up unsent notifications, not inside the request | Requests stay fast; a mail-server failure never blocks a complaint and is retried |
| 2026-12-11 | Nodemailer 10.6, node-cron 4.6 (jobs inside the API server), PDFKit pinned to 0.20.2 | PDFKit 0.21 loads an ES-module-only font library that the CommonJS backend and Jest cannot load |
| 2026-12-11 | Email confirmation on by default (`REQUIRE_EMAIL_VERIFICATION=true` in `.env.example`); one-time link tokens stored only as SHA-256 hashes | FR-1; a copy of the database cannot be used to reset passwords |
| 2026-12-11 | Design change: a rating may be changed until the complaint closes (7 days after resolution), not only given once | A student who reopens and gets a better answer can say so (report §5.5.1) |
| 2026-12-11 | An escalated complaint taken back into work by the grievance cell gets a new deadline from its priority | Otherwise the next morning's job would escalate it again |
| 2026-12-11 | Charts drawn in plain HTML/CSS instead of Chart.js; series colours #2E73B8 and #AD7512 checked with a palette checker | Same fonts and colours as the rest of the app, no extra library, keyboard and screen-reader access, table view for every chart |
| 2026-12-11 | `scripts/demo-history.js` adds 45 [DEMO] complaints for the report screenshots | Charts need some history to show; all such data is marked and is not reported as results |
| 2026-12-11 | The website is an independent product, not made for VIT: no institute name or logo in the app; logo slot (`public/brand/`) removed. Supersedes the VIT-branding and logo rows above. The college on the report title page stays in `docs/project-info.typ` until the team sends its details | Team decision |
| 2026-12-11 | New design system "Ice Blue + Tangerine": ice blue #D9EEF4, navy #172B46, tangerine #FFB17A, soft white #F7FAF8, muted blue #8AB9C9, sage #DCEFE4, apricot #FBE8D8; status colours Pending tangerine, In progress muted blue, Resolved sage, Rejected #F2C5C5, Closed #E5E7EB; Instrument Serif + Inter; navy navigation; card layouts. Supersedes the powder blue / cream / cherry design | Team brief. All text pairs checked for 4.5:1; tangerine and muted blue used only as fills behind navy text |
| 2026-12-11 | Extra tokens beyond the brief: secondary text #4A5B73, error text #9B3A2E, Under review tint #FBD2B3, Escalated uses apricot with a #C4682B outline; chart colours #1F74A0 and #C4682B | Needed for readable secondary text and errors; Escalated had no colour in the brief; brief colours too light for chart marks (palette validator) |
| 2026-12-11 | UI enhancement on top of the Ice Blue + Tangerine design: floating question marks and chat bubbles (CSS keyframes, no library), card icons and hover lift, connected progress tracker, stronger button feedback. Brief's colour values (#DCEFF3, #1B2C49, #FFB77F, #F5F7F4) are within a few shades of the existing tokens, which were kept; blue-grey #8295A9 added for decorations only | Team brief asked to preserve the existing palette; keeping the tokens avoids re-checking every contrast pair |
| 2026-12-12 | Stayed on Prisma 6.19; the CLI libraries flagged by `npm audit` are pinned to fixed versions with npm `overrides` (`deepmerge-ts` 8.0.2, `effect` 3.22.6). Supersedes the 2026-12-10 "re-check in Phase 7" note | Removes all four high-severity advisories without Prisma 7's configuration changes; migrations and all tests pass |
| 2026-12-12 | `users.token_version` column, part of the signed token; raised on password change or reset | Ends every other open session after a password change (NFR-4); found as a known gap in Phase 6 |
| 2026-12-12 | Production: one Docker container (API serves the built web app, gzip on) plus MySQL 8.4; runtime image is `node:22-bookworm` (not `-slim`) because it already has the OpenSSL library Prisma needs | One program to deploy; no system packages to install during the build |
| 2026-12-12 | Prisma CLI moved from dev to runtime dependencies; `npm run start:prod` applies migrations before starting | Migrations run on the server at start-up (`prisma migrate deploy`, never destructive) |
| 2026-12-12 | `scripts/setup-production.js` creates categories, deadlines and the first admin from environment variables, with no demo data; categories and deadlines moved to `prisma/config-data.js`, shared with the seed | A real deployment must not contain demo accounts |
| 2026-12-12 | Report figures: one shared date formatter and single-pass counting in `services/reports.js` | `/reports/summary` blocked the server for 0.6 s and failed NFR-3 under load (report §6.6) |
| 2026-12-12 | gzip compression (`compression` 1.8.2) for all answers | Pages took 3.5 s on a slow mobile connection; 2.0 s after (NFR-3) |
| 2026-12-15 | Failed logins limited per account and address (10 / 15 min) plus per address (100 / 15 min), replacing the per-address limit | Students share one campus address; the old limit let a few typos lock everyone out (report §6.2) |
| 2026-12-15 | `src/db.js` loads `config` before creating the Prisma client | A script that loaded the database first used `.env` instead of `.env.test`; found when a browser test edited the development database |
| 2026-12-15 | No requirement changes in Phase 7; user acceptance testing (report §6.5) left to the team with the kit in `uat/` | Results must come from real participants |
| 2026-12-15 | Report §3.1.2 checked against the Gazette of India texts of the AICTE 2019 (no. 410, 19 Nov 2019) and UGC 2023 (no. 233, 11 Apr 2023) regulations; all four facts confirmed; clause numbers, committee and ombudsperson time limits, and Gazette details added to references 22 and 23 | Team supplied the official PDFs; closes the citation check opened 2026-12-11 |
| 2026-12-15 | Phase 8: report Chapter 7 compares CampusVoice with papers [2], [5], [6], [11], [12], [13] only as far as each paper describes a feature; pilot and UAT figures left as placeholders | Data-integrity rule: results only from real runs or real users |
| 2026-12-15 | Slides as an online deck (exports to PowerPoint and PDF) and a 59 s demo video recorded by a Playwright script on demonstration data | Repeatable; the video is a fallback if the live demo fails in the viva |
| 2026-12-16 | No sample data anywhere outside the test database: demo seed became guarded test fixtures (`prisma/test-seed.js`), demo logins removed from the login page, `demo-history.js` and `demo-video.js` deleted, development database cleared of demo users and complaints | Team wants the site to hold only real data |
| 2026-12-16 | Classifier prototype: linear SVM on the University Students Complaints dataset (Al Amin 2026, CC BY 4.0, revision ce141f8), grouped 5-fold cross-validation; results in report §8.4 and `ml/results/` | No public Indian college complaint dataset; the Marathi civic dataset (IEEE DataPort) needs an IEEE sign-in |
| 2026-12-16 | Classifier v2: sentence embeddings (paraphrase-multilingual-MiniLM-L12-v2, revision e8f8c21) with an SVM tuned by nested grouped cross-validation, for category and department; severity keeps v1 (no variant beat it). Chosen from 6 variants on 15 grouped folds (`ml/improve_svm.py`); category accuracy 0.75 → 0.83, department 0.73 → 0.80. Selection bias disclosed in report §8.4 | Sentence embeddings match meaning, not exact words; multilingual model also accepts Hindi and Marathi text |
| 2026-12-16 | Classifier round 2: kept v2 (larger embedding combinations not better beyond noise; automatic nested selection 0.82 / 0.80 confirms v2 is under 1 point optimistic). Saved models now suggest only above a confidence threshold set on training data (about 75% kept) and answer "not sure" otherwise; 12 pytest checks in `ml/tests` | Suggestions are more accurate when the model is sure; uncertain cases go to people |
| 2026-12-16 | Synthetic training data tested and not adopted: 94 AI-written complaints (10 that echoed real complaints removed) added to training only, scored on real complaints; rare departments improved but overall accuracy did not (department 0.80 → 0.79, severity 0.67 → 0.59) | Final models use real data only; synthetic file kept, labelled, for transparency |
| 2026-12-17 | Team chose to use the 94 synthetic complaints for the department model only (training data only; scores still from real complaints). Original 5 folds: accuracy 0.75 either way, macro F1 0.58 → 0.60; test split 0.81 → 0.88. Category and severity stay on real data | Rare departments (Examination, Library, Canteen) become usable at almost no cost; synthetic data hurt category and severity |
| 2026-12-19 | UI motion polish after a design review: hover effects only on devices that can hover, press feedback `scale(0.97)` on all buttons, 180ms fade for app page changes, toasts slide in and out with transitions and pause on hover or a hidden tab, checkbox tick grows from 60% not 0, status line uses a stronger ease-in-out over 500ms, chart bars animate with clip-path instead of width/height, uneven landing reveal delays; reduced motion now keeps short fades and removes only movement | Feels faster and more responsive for staff who use the app all day; no layout work per animation frame; gentler but not motion-free for reduced-motion users |
| 2026-12-19 | Applied five improvement plans (`plans/`): hero no longer runs off phone screens (grid limited to the screen width; step labels wrap whole words), admin "Add" forms and the phone menu drop in over 200ms, staff action sections turn their "+" in 200ms and fade their content in, durations shared as `--dur-*` tokens | Phone overflow was the most visible defect (found by a taste-skill page check); the motion items came from an animation audit |
| 2026-12-19 | Design critique (impeccable + Emil Kowalski rules, 25/40, 45 findings) fixed for the 5 major and the key minor findings. FR-34 added: staff or an admin move a complaint to the ragging/harassment category (High priority, grievance cell, student and admins told); BR-4 extended: that category cannot be hidden or lose its sensitive flag. Escalation shown as a handover flag on the last step reached; role changes, hiding a category and rejecting need confirmation | Team choice ("5 major + key minor", "Add reclassify", "Handover flag"). A ragging complaint filed under another category had no path to the grievance cell; one-slip actions could grant access or close complaints for good |
| 2026-12-21 | Separate student portal (`/student`) and staff portal (`/staff`): each explains its side and has its own login; the home page shows both to visitors who are not logged in. After login the server-side role still decides the dashboard, so the wrong portal cannot open the other side's pages; `/login` stays for email links | Team request: students and staff should each have their own page; one shared login page did not show staff where to go |
| 2026-12-21 | Login page redesigned as a choice of two equal buttons, Student Login (tangerine) and Admin Login (navy), with a quiet Staff Login link; new Admin Login page (`/admin`). Each login page now accepts only its own role (replaces the earlier rule that any account could use any portal); a wrong account is not signed in and is pointed to its own login. Server-side role checks unchanged. Fixed: logging in now returns to the page that asked for it | Team request: clearly separate Admin and Student logins; staff keep a link so they are not locked out |
| 2026-12-21 | Staff role removed at the team's request: only students and the grievance cell (admin) use CampusVoice, and the grievance cell receives and resolves every complaint. Staff Login, staff queue and forwarding (FR-20) and staff figures (FR-33) removed; FR-2, FR-8, FR-12, FR-17 to FR-19, FR-21 to FR-23, FR-25, FR-27, FR-29, FR-34 and BR-5 reworded (SRS 0.5). A member's own queue (FR-17) is now on the admin overview. No database migration: `STAFF` stays in the enum so old rows load, but such accounts cannot log in. Fresh installs make the first admin responsible for every category except Other | Team choice ("Admin handles all"); one accountable owner per complaint inside the system, simpler for a small college. Wardens and teachers are contacted by the grievance cell outside the system |
| 2026-12-22 | Website redesigned as a standard college ERP / student information system (impeccable skill, canon direction; user's choices: replace the palette, "college office portal" feel, short portal home, reference "University ERP / SIS"). One institutional blue on light grey and white, system fonts, header bar + module tabs, titled panels and tables; removed the serif headings, pastel glows, floating decorations, illustrations, eyebrow labels, hover lifts and scroll animations. UI only: no API or backend change. Found and fixed on the way: wide admin tables widened the phone page (screen-reader text escaping the scroll box); the phone-width test now measures against the device width | Team request to remove the AI-generated look; a familiar ERP look is what students and office staff expect from an official grievance portal, and it loads faster (no web fonts) |
