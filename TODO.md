# CampusVoice: TODO

**Last updated:** 2026-12-25 · **Current phase:** 8: Report & presentation. Report chapters 7 and 8, abstract, acknowledgement draft and user manual written; slides, demo video and viva notes ready. Waiting on the team: project details, user acceptance testing, a hosting account, M1/M2/M3 approvals and the college's formatting guidelines

| Phase | Done / Total |
| --- | --- |
| 1. Ideation & literature review | 9 / 10 |
| 2. Requirements & analysis | 10 / 12 |
| 3. System design | 8 / 9 |
| 4. Setup & backend core | 12 / 12 |
| 5. Frontend & user modules | 17 / 17 |
| 6. Advanced features | 12 / 12 |
| 7. Testing & deployment | 10 / 13 |
| 8. Report & presentation | 20 / 23 |

How to use: tick a box when the task is done, update the counts above, and update the
matching report chapter in `docs/chapters/`.

## Phase 1: Ideation & literature review (2026-12-07 → 2026-12-13)

- [x] Define the problem statement
- [x] Choose the project domain and name (CampusVoice)
- [x] List core modules and features
- [x] Collect 20+ research papers from 2019–2026 (21 found)
- [x] Write the literature review with research gaps
- [x] Set up the project folder, plan, TODO and report skeleton
- [x] Confirm full citation details for paper 6 (Anusiuba et al.) from the university repository record
- [x] Write the project synopsis (`docs/synopsis.typ` → `docs/synopsis.pdf`)
- [x] Share project details between report and synopsis (`docs/project-info.typ`)
- [ ] *(Deferred: team will provide later)* Fill in names, roll numbers, guide and college in `docs/project-info.typ`, then submit the synopsis and literature review to the guide for approval (Milestone M1)

## Phase 2: Requirements & analysis (2026-12-14 → 2026-12-27)

- [x] Base the requirements on the literature review and the AICTE 2019 and UGC 2023 grievance regulations; no survey (team decision 2026-12-11, report §3.1)
- [x] Describe the existing system and the proposed system (report §3.2–3.3)
- [x] Define user classes (report §3.4)
- [x] Write functional requirements with MoSCoW priorities: 33 requirements (report §3.5)
- [x] Write business rules: complaint ID, status transitions, deadlines, anonymity (report §3.6)
- [x] Write non-functional requirements with measurable targets (report §3.7)
- [x] Feasibility study: technical, economic, operational, schedule (report §3.8)
- [x] Compare tech stacks and recommend one (report §3.9)
- [x] Define hardware and software requirements (report §3.10) and compile the standalone SRS (`docs/srs.pdf`)
- [ ] Team confirms the tech stack (React + Node.js/Express + MySQL) and the business-rule choices BR-3 and BR-5
- [x] Check the AICTE 2019 and UGC 2023 citations (references 22 and 23, report §3.1.2) against the Gazette of India PDFs supplied by the team (2026-12-15): all facts confirmed; Gazette details and clause numbers added
- [ ] Get the SRS approved by the guide (Milestone M2)

## Phase 3: System design (2026-12-28 → 2027-01-10)

- [x] System architecture diagram (report §4.1, `docs/figures/architecture.svg`)
- [x] Use-case diagram (report §4.2)
- [x] Data flow diagrams: level 0 and level 1 (report §4.3)
- [x] ER diagram (report §4.4)
- [x] Database schema: 11 tables, validated Prisma schema in `design/schema.prisma` (report §4.5)
- [x] Complaint status workflow diagram (report §4.6)
- [x] UI wireframes: login, my complaints, new complaint, complaint detail, staff queue, admin dashboard (report §4.7)
- [x] API endpoint list (`design/api.md`, report §4.8) and security design (report §4.9)
- [ ] Design review with the guide (Milestone M3); record outcome in report §4.9

## Phase 4: Setup & backend core (2027-01-11 → 2027-01-31)

- [x] Create Git repository and `src/` structure (`git init` done, `.gitignore` keeps `.env` and uploads out; `src/frontend/` comes in Phase 5; no commit yet)
- [x] Set up MySQL database and Prisma schema (first migration `prisma/migrations/…_init`, 11 tables)
- [x] Seed data: 10 categories, SLA rules, demo admin/staff/students, 5 demo complaints (`npm run db:seed`)
- [x] Auth: register, login, JWT, role-based middleware, profile and password change (FR-1–FR-5)
- [x] Complaint API: create, list (filters, pagination), view, priority, comments, withdraw, reopen, forward
- [x] Unique complaint ID generation `CV-YYYY-NNNNNN` (atomic counter; tested with 20 at once)
- [x] Status workflow API with history log (BR-2, BR-6, BR-8)
- [x] File upload for attachments (type, content and size checks; protected download)
- [x] Assignment of complaints to staff (automatic by category, manual by admin)
- [x] API tests with Jest + Supertest: 77 tests, all pass; 95% statement coverage (2026-12-10)
- [x] Update report Chapter 5 (implementation: backend) and Chapter 6 (backend test results)
- [x] *(Team)* Create the GitHub repository, make the first commit and push (github.com/anvipanari0918-cyber/Complaint_System, 2026-12-12)

## Phase 5: Frontend & user modules (2027-02-01 → 2027-02-21)

- [x] Project setup: React 19 + Vite 8 + Tailwind 4 + React Router 7 (`src/frontend/`)
- [x] Design system: VIT-inspired palette (60-30-10), DM Serif Display + Plus Jakarta Sans, components (report §5.3.1); replaced on 2026-12-11, see below
- [x] UI enhancement: floating question marks and chat bubbles, atmospheric glows, card icons and hover lift, connected progress tracker with glowing current stage, button glow and arrow motion; reduced-motion safe; no overlap at 5 screen widths (report §5.3)
- [x] Redesign as an independent website: Ice Blue + Tangerine palette, Instrument Serif + Inter, navy navigation, card layouts, new status colours, CampusVoice mark; VIT name and logo slot removed; screenshots retaken (report §5.3)
- [x] Landing page with hero, dashboard preview and trust bar
- [x] Login and registration pages
- [x] Student: overview, submit complaint form (attachments, anonymous, urgent), tracking ID receipt
- [x] Student: my complaints list and status timeline; reopen, withdraw, mark urgent
- [x] Staff: queue, update status, add remarks, replies and internal notes, forward
- [x] Admin: overview, assign complaints, manage people and categories
- [x] Responsive layout for mobile browsers; accessibility checks (axe-core) pass on all 13 pages
- [x] End-to-end flow working (Milestone M5): 29 Playwright tests pass (2026-12-11)
- [x] Update report Chapter 5 (implementation: frontend) with screenshots
- [x] Separate student portal (`/student`) and staff portal (`/staff`), each with its own page and login, linked from the home page; 5 new browser tests, all 55 pass (FR-3, report §5.3, §6.3)
- [x] Login page redesign: two equal buttons, Student Login and Admin Login (plus a Staff Login link), each opening its own login page (`/student`, `/admin`, `/staff`) that accepts only its own role; a visitor returns to the page that asked them to log in; 61/61 browser tests pass (FR-3, report §5.3, §6.3, Appendix A)
- [x] Staff role removed (team decision 2026-12-21): Staff Login, staff queue, forwarding and staff figures gone; grievance cell handles every complaint, member's own queue on the admin overview; requirements (Ch 3, SRS 0.5), design, diagrams, Chapters 1–8, user manual, synopsis, UAT kit and README updated; 129/129 API and 58/58 browser tests pass
- [x] Redesign as a standard college ERP portal (2026-12-22, impeccable): new tokens and system fonts, header + module tabs, panels and tables, short portal home, decorations and showy motion removed; PRODUCT.md and DESIGN.md added; report §5.3 and CLAUDE.md design rules updated; screenshots retaken with [TEST] fixtures; finish review passed (phone order of home and complaint pages, Reports count strip, stacked settings tables on phones); 129/129 API and 61/61 browser tests pass
- [x] GitHub-ready README (2026-12-25): features, technologies, structure, installation, manual and one-click run, screenshots, security notes; `.gitignore` also covers Python caches, virtual environments and logs; repository scanned for secrets (none found)

## Phase 6: Advanced features (2027-02-22 → 2027-03-07)

- [x] Email notifications on status change (outbox job every minute; SMTP or files in development) (FR-26, FR-27)
- [x] In-app notifications (built in Phase 5: API, notification panel, tests)
- [x] Anonymous complaint option (API in Phase 4, form option in Phase 5)
- [x] Auto-escalation job for overdue complaints, plus deadline reminders and auto-close (FR-28, FR-29, BR-7)
- [x] Feedback and rating after resolution; can be changed until the complaint closes (FR-14)
- [x] Admin dashboard with charts (by category, status, month, rating; filters; table views) (FR-30, FR-31)
- [x] Export reports to CSV/PDF (FR-32)
- [x] Email verification and password reset (FR-1, FR-4)
- [x] Deadline settings per priority on the Categories page (FR-24)
- [x] Staff figures on the queue: resolved this month, average rating (FR-33)
- [x] Demonstration history script for the report screenshots (`scripts/demo-history.js`, all marked [DEMO])
- [x] Update report Chapter 5 and Chapter 7 (also §4.8 API table, §6.2–§6.4 results)

## Phase 7: Testing & deployment (2027-03-08 → 2027-03-21)

- [x] Write test cases table (report §6.4): TC-1 to TC-12
- [x] Unit and API tests passing (127/127, coverage 95.3% of statements)
- [x] UI tests with Playwright: journeys, accessibility, phone layout, test cases through the interface (46/46)
- [x] Run the test cases through the user interface (`e2e/testcases.spec.js`; TC-11 and TC-12 at API and load level)
- [x] Fix bugs found: old sessions after password change, campus-wide login lockout, slow report figures, uncompressed pages, unclear category message, scripts using the wrong database
- [x] Security check: `npm audit` (Prisma CLI libraries pinned to fixed versions; Prisma 7 not needed), headers, sessions, login limit (report §6.7)
- [x] Performance test, 200 users and page loading (NFR-3, report §6.6; raw results in `docs/test-results/`)
- [x] Docker image, docker-compose, first-time setup script, `DEPLOY.md`; tested locally with the smoke test (report §5.6, §6.8)
- [x] User acceptance testing kit: plan, tasks, questionnaire, observation sheet, scoring script (`uat/`)
- [x] Record test results in report Chapter 6
- [ ] *(Team)* Run user acceptance testing with 6–10 students and 2–4 grievance cell members (`uat/UAT-PLAN.md`); send the results for report §6.5; change Chapter 3 for any requirement they find wrong or missing (§3.1.4)
- [ ] *(Team)* Choose a host and create the account (`DEPLOY.md`: own server with Docker, or Railway); then deploy, run `scripts/smoke-live.js` against it, and put the address in report §5.6
- [ ] Milestone M7: tested and deployed

## Phase 8: Report & presentation (2027-03-22 → 2027-04-04)

- [x] Fill results and screenshots (Chapter 7): test summary, NFR evidence, comparison with the literature (pilot figures wait for UAT)
- [x] Write conclusion, limitations and future scope (Chapter 8; SUS score waits for UAT)
- [x] Write abstract (final version; SUS sentence waits for UAT)
- [x] Certificate, declaration and acknowledgement pages (acknowledgement drafted with placeholders)
- [x] User manual (Appendix A)
- [x] Compile final PDF (`docs/report.pdf`, 86 pages; recompile after the team's details are in)
- [x] Presentation slides (15 slides, online deck; download as PowerPoint or PDF from the deck)
- [x] Demo video (`docs/demo/campusvoice-demo.mp4`, 59 s, demonstration data; `src/frontend/scripts/demo-video.js` records it again)
- [x] Viva preparation: likely questions and answers (`docs/viva-prep.md`)
- [x] SVM complaint classifier prototype on the University Students Complaints dataset (`ml/`, report §8.4)
- [x] SVM v2: multilingual sentence embeddings with nested-tuned SVM for category and department (`ml/improve_svm.py`, report §8.4)
- [x] SVM round 2: automatic (bias-free) selection check, "not sure" threshold in saved models, 12 pytest checks (`ml/tests`)
- [x] Data collection kit for real complaints: Google Form script, guide, response cleaner + tests (`ml/collect/`)
- [ ] **Team:** run the form and collect at least 30 real complaints per category (300–500 in total); review labels in pairs; send the CSV (`ml/collect/README.md`)
- [x] Synthetic training data test: 94 AI-written complaints, training only, scored on real data; no overall gain; used for the department model only (decided 2026-12-17) (`ml/synthetic_test.py`, report §8.4)
- [x] Remove all demo data: demo accounts and complaints cleared from the development database, demo seed turned into test-only fixtures, demo logins removed from the login page, `demo-history.js` and `demo-video.js` deleted
- [ ] *(Team)* Re-record the demo video and retake the report screenshots once real data exists (current ones show the removed demonstration data)
- [ ] *(Team)* Proofread against the college's formatting guidelines, fill `docs/project-info.typ`, add UAT results (§6.5, §7.4, Ch 8, abstract), then recompile and submit (Milestone M8)
- [x] UI motion polish from the design review (hover only on hover devices, press feedback, faster page changes, toast transitions, clip-path chart bars, gentler reduced motion); 44/44 browser tests pass, decoration check clean (2026-12-19)
- [x] Five improvement plans applied (`plans/`): phone overflow in the landing hero fixed, admin forms and phone menu drop in, action sections fade in, shared duration tokens; 44/44 browser tests pass (2026-12-19)
- [x] Design critique fixes (impeccable + Emil Kowalski review, score 25/40, 2026-12-19): students see that their complaint is anonymous; ragging question on the form and staff/admin move to the grievance cell (FR-34, BR-4 lock); error summary on a failed submit; staff queue fits laptop screens; role changes and hiding a category need confirmation; reject needs confirmation; reply/internal-note switch; progress track built from real history with escalation as a handover flag. Backend 127/127, browser 46/46
- [x] Laptop launcher: `run_campusvoice.bat` / `run_campusvoice.sh` with a "How to run on Windows" section in `README.md`; settings file from `.env.example` with FILL_IN values, MySQL, port and package-change checks; tested on Linux on a clean copy (2026-12-21). Not yet tried on Windows; retested 2026-12-22 on a clean copy of the redesigned version (first run, install, database setup, admin login, port-in-use message, Ctrl+C, quick restart)
- [x] Launcher fixes after a second clean-copy test (2026-12-21): ports checked before packages and database (a second start had restarted the running API), Ctrl+C now stops the API and website with their child processes, `.gitattributes` keeps CRLF in `.bat` files
