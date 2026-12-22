#import "../template.typ": todo

= Testing

== Testing Strategy

Testing is done at four levels:

- *Unit tests* (Jest) check the business rules that do not need a database, such as the allowed status changes (BR-2), the remark rule (BR-6) and the complaint code format (BR-1).
- *API tests* (Jest and Supertest) send real HTTP requests to the backend, which uses a separate test database (`campusvoice_test`). Before a run, the migrations are applied to it; each test starts from empty tables and creates the users and complaints it needs. The tests refuse to run against any other database.
- *Browser tests* (Playwright) run the main journeys in a real Chromium browser against the running application, check every page with the axe-core accessibility engine, and check the layout on a phone-sized screen.
- *Performance tests* measure response times with 200 simultaneous users and page load times in a real browser (NFR-3, §6.6).
- *Security checks* review the dependencies for known vulnerabilities and test the login and session rules (NFR-4, §6.7).
- *User acceptance testing* with students and the grievance cell checks that the requirements fit real users (§6.5).

Each test names the requirement it checks (FR-, BR- or NFR- number), so the results can be traced back to Chapter 3.

== Backend API Tests

@tab:api-tests summarises the automated backend tests as last run on 2026-12-21 (Node.js 22, MySQL 8.0, development machine).

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Test file*], [*What it checks*], [*Tests*], [*Passed*]),
    [`workflow.test.js`], [Allowed and refused status changes (BR-2), remark rule (BR-6), code format (BR-1); the removed staff role can make no change], [22], [22],
    [`auth.test.js`], [Registration, college email domain, password rules, login, deactivated users, profile and password change, other sessions signed out after a password change, old staff accounts refused at login and on every request (FR-1 to FR-5, FR-23, NFR-4)], [13], [13],
    [`complaints.test.js`], [Submitting, codes, auto-assignment, deadlines, urgent and sensitive priority, list scoping (students their own, the grievance cell all, a member's own queue) and filters, access to other students' complaints, anonymity (FR-6 to FR-12, FR-17, FR-21, BR-1, BR-3 to BR-5, NFR-5)], [14], [14],
    [`workflow-api.test.js`], [Status changes by any grievance cell member, assignment only to active members, the forward endpoint gone, priority change, withdraw, reopen within and after 7 days, internal notes, insert-only history (FR-10, FR-13, FR-15, FR-16, FR-18, FR-19, FR-22, BR-2, BR-6 to BR-8)], [17], [17],
    [`uploads.test.js`], [Allowed types, fake file content, size and count limits, protected download (FR-7, NFR-6)], [6], [6],
    [`admin.test.js`], [Categories mapped only to active grievance cell members, grievance cell accounts (staff accounts refused), user deactivation, admin self-lockout, error format, security headers (FR-2, FR-21, FR-23, BR-4)], [8], [8],
    [`notifications.test.js`], [Who is notified of each event, internal notes, anonymity in messages, mark as read, other users' notifications (FR-26, FR-27, BR-5)], [5], [5],
    [`jobs.test.js`], [Escalation of overdue complaints with its history row and notifications, no double escalation, unassigned complaints, new deadline after an escalated complaint is taken back, the grievance cell (not the student) resolves an escalated complaint; reminders once per complaint; auto-close after 7 days (FR-28, FR-29, BR-2, BR-3, BR-7)], [8], [8],
    [`email.test.js`], [Notification emails sent once with a link, anonymous students never named, no email to deactivated users, retry after a failed send; email confirmation before login, resent and expired links; password reset, same answer for unknown emails, only a hash of the token stored, every session signed out after a reset (FR-1, FR-4, FR-26, FR-27, BR-5, NFR-4)], [11], [11],
    [`reports.test.js`], [Rating only after resolution and only by the owner, change until closed, report figures, date and category filters, CSV contents and formula guard, PDF download, the removed staff figures endpoint, deadline settings and their order rule, access for the grievance cell only (FR-14, FR-24, FR-30 to FR-32, BR-5)], [11], [11],
    [`login-limit.test.js`], [Failed logins limited per account and address: one account blocked after 10 failures, other students on the same address unaffected, successful logins never counted, 100 failures from one address block it (NFR-4)], [4], [4],
    [`static.test.js`], [Production mode: page addresses answered with the web app, built files cached, API answers still JSON, gzip compression (NFR-3)], [4], [4],
    [`mark-sensitive.test.js`], [The grievance cell moves a complaint filed elsewhere to the ragging/harassment category: High priority with a new deadline, the grievance cell owns it, the student and admins are told, an internal note keeps the reason; refused for students, old staff accounts, closed complaints and complaints already in that category; the admin cannot hide that category or turn off its sensitive flag (FR-34, BR-4, NFR-5)], [6], [6],
    table.cell(colspan: 2)[*Total*], [*129*], [*129*],
  ),
  caption: [Backend API test results],
) <tab:api-tests>

The tests cover 94.6% of statements, 81.1% of branches and 95.6% of functions in the backend code (Jest coverage report, 2026-12-21).

Writing the tests found two defects, both fixed before the results above:

+ *Duplicate complaint codes under load.* Twenty complaints submitted at the same moment made some requests fail, because two requests tried to create the year's counter row at the same time. The counter is now updated atomically (§5.2.4).
+ *Category edit reset other fields.* Editing one field of a category (for example its default priority) reset fields that were not sent, such as "sensitive", to their defaults. This could have removed the High-priority rule from the Ragging/Harassment category (BR-4). Edits now change only the fields sent.

Phase 7 found three more, also fixed and covered by the tests above:

+ *Old sessions survived a password change.* A password reset did not end sessions that were already open, so someone who had stolen a session kept it for up to 24 hours. Each account now has a token version that is raised on every password change or reset; older sessions are refused, and the person who changed the password gets a new session (§4.5, NFR-4).
+ *Login limit could lock out a whole campus.* Failed logins were counted per internet address. Students on a campus network share one address, so ten typing mistakes by anyone, or one attacker, would have blocked every student's login for 15 minutes. Failures are now counted per account and address (10), with a looser limit per address (100) against guessing many accounts.
+ *Unclear message for a missing category.* A complaint without a category was refused, but with the technical message "Too small: expected number to be >0". It now says "Choose a category" (TC-2).

== Browser Tests

The browser tests start the backend on the test database and the frontend development server, reset the test database and fill it with the test fixtures (test accounts and five test complaints), and then drive Chromium like a user. Sign-up and password-reset emails are written to a folder, where the tests read them and open their links. @tab:browser-tests lists the tests as last run on 2026-12-22. In Phase 5 the 29 tests then available passed in three consecutive runs; Phase 6 added 10 more, the redesign one and Phase 7 four, and all 44 passed in a full run. The separate student and staff portals (2026-12-21) added nine, and all 55 passed in a full run. The login page with Student Login and Admin Login buttons and role-specific login pages (2026-12-21) brought the total to 61, all passed in a full run. Removing the staff role (2026-12-21) took out the staff pages and their tests and added checks that no staff login remains; all 58 passed in a full run. The redesign to a standard college ERP look (2026-12-22) replaced the decoration check with a check that the home page has no motion or decoration, and added three pages to the phone-width checks (People, the complaint list and a complaint page), which now also compare the page with the device width. All 61 passed in a full run on 2026-12-22.

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Test file*], [*What it checks*], [*Tests*], [*Passed*]),
    [`journey.spec.js`], [A new student registers, confirms the email through the emailed link, raises a complaint with a photo and receives a tracking ID; the grievance cell member responsible for Hostel finds it in their queue on the overview, cannot save "Resolved" with a short remark, and resolves it; the student sees the unread notification, opens it and can reopen the complaint; an anonymous complaint shows "Anonymous student" to the grievance cell; the grievance cell assigns an unassigned complaint to one of its members; a student cannot open another student's complaint; the student rates the resolution and the rating reaches the grievance cell and reports; the grievance cell reads the reports and downloads the CSV and PDF; the admin changes the deadlines; a student resets a forgotten password from the emailed link; the grievance cell moves a Hostel complaint describing ragging to the ragging category, and the student then sees it there (FR-34); rejecting asks for confirmation and can be cancelled], [12], [12],
    [`a11y.spec.js`], [Every page (18, covering both roles, including reports, the login page and the two role login pages, password reset and email confirmation) checked with axe-core against WCAG 2.1 A and AA rules, failing on any serious or critical problem; skip link and visible focus; notification panel opened and closed with the keyboard; the home page has no moving or decorative elements and its main button works], [21], [21],
    [`responsive.spec.js`], [On a phone-sized screen (Pixel 7): no sideways scrolling on 13 pages, including reports, the login pages, People, the complaint list and a complaint page, with the page and window no wider than the device; the menu opens, navigates and closes], [14], [14],
    [`testcases.spec.js`], [Test cases first checked only through the API, now through the interface: a complaint without a category is refused with a clear message (TC-2); a text file is refused in the browser, and one renamed to `.png` is refused by the server (TC-9); a complaint past its deadline is escalated and appears on the grievance cell's dashboard (TC-4); changing the password keeps the current session and signs out the other one (TC-10)], [4], [4],
    [`portals.spec.js`], [The login page shows only Student Login and Admin Login, as two buttons of the same size, each opening its own login page; the home page offers both and nothing for staff, and `/staff` no longer exists; a student, the admin and a second grievance cell member each log in on their own page and reach their own pages, the member seeing their own queue; Admin Login refuses a student account and Student Login refuses the admin account, each pointing to the right login without signing in; after choosing a login, a visitor returns to the page that asked them to log in; a logged-in user who opens a login page goes to their dashboard (FR-3, FR-17)], [10], [10],
    table.cell(colspan: 2)[*Total*], [*61*], [*61*],
  ),
  caption: [Browser test results],
) <tab:browser-tests>

The browser tests found these problems, all fixed before the results above:

+ *Faint step numbers.* The large numbers 01–04 on the landing page did not have enough contrast with the background (axe-core). They now use the secondary text colour (4.8:1).
+ *Settings tables wider than the phone.* On the Categories and People pages, screen-reader-only text inside the wide tables escaped their scrolling box and made the whole page 737 px wide on a 412 px phone. The tables' boxes now contain that text, and on phones these tables show each row as a stacked list. The phone-width test now compares the page with the device width, and it failed on the old code before the fix.
+ *Logo link name.* The logo link had a spoken name that did not match its visible text, which confuses people who use voice control (axe-core). The visible text is now the name.

One more problem was found while preparing the screenshots: the login limit counted successful logins as well as failed ones, so after ten logins from one address even correct passwords were refused for 15 minutes. On a campus where many students share one internet address, this would have locked students out. Only failed attempts are counted now; this was checked by hand against the running server (12 successful logins accepted, the 11th wrong password refused).

In Phase 7 the password-reset journey began to fail every time. The test typed the email address right after clicking "Forgot your password?", and the login page it was leaving has a field with the same label, so the text could land on the old page. The application was not at fault; the test now waits for the new page's heading before typing, and passed in repeated runs.

In Phase 6, looking at the phone screenshots of the Reports page showed that the chart bars were out of proportion: the bar length was reduced by a fixed width to leave room for the number, so on a narrow screen short bars looked much shorter than they should. Each bar is now drawn to its true length, with the number placed after it.

== Test Cases

@tab:testcases lists the test cases with their results on 2026-12-15. Every case was run through the user interface by the browser tests and against the API by the backend tests, except TC-11 and TC-12, which can only be checked at those levels.

#figure(
  table(
    columns: (auto, 1fr, 1fr, auto),
    table.header([*ID*], [*Test case*], [*Expected result*], [*Result*]),
    [TC-1], [Student submits a complaint with all fields and a photo], [Complaint saved; unique ID shown], [Pass (API, browser)],
    [TC-2], [Student submits without a category], [Complaint refused; "Choose a category" shown at the field], [Pass (API, browser)],
    [TC-3], [The grievance cell changes status to In Progress], [Status history updated; student notified in the app and by email], [Pass (API, browser)],
    [TC-4], [Complaint passes its deadline], [Status set to Escalated; grievance cell notified and sees it on the dashboard], [Pass (API, browser)],
    [TC-5], [The grievance cell opens an anonymous complaint], [Student identity hidden], [Pass (API, browser)],
    [TC-6], [Student rates a resolved complaint], [Rating saved; assigned member notified; shown in reports], [Pass (API, browser)],
    [TC-7], [Admin exports the complaint list], [CSV and PDF downloaded; anonymous students hidden], [Pass (API, browser)],
    [TC-8], [User resets a forgotten password], [Link emailed; new password works once; old sessions end], [Pass (API, browser)],
    [TC-9], [Student attaches a text file, then a text file renamed to `.png`], [Both refused; no complaint saved], [Pass (API, browser)],
    [TC-10], [User changes the password while logged in on two devices], [This device stays logged in; the other is logged out], [Pass (API, browser)],
    [TC-11], [Someone tries wrong passwords for one account], [Blocked after 10 failures for 15 minutes; other students on the same network can still log in], [Pass (API)],
    [TC-12], [200 users use the system at once], [Responses under 1 s; pages under 3 s], [Pass (§6.6)],
  ),
  caption: [Test cases and results],
) <tab:testcases>

"API" means the case passed in the backend tests of @tab:api-tests and "browser" in the browser tests of @tab:browser-tests, which use the interface as a person would. The login limit (TC-11) is switched off while the browser tests run, so that they can log in freely, and is tested on its own.

== User Acceptance Testing

The requirements were not checked with a survey (§3.1), so user acceptance testing is where real students and grievance cell members confirm them. The plan, task sheets and questionnaire are in the `uat/` folder of the project:

- *Participants:* 6 to 10 students from at least two years and two departments, and 2 to 4 people who could sit on the grievance cell and handle complaints. None are on the project team. People are recorded only by code (S1, G1).
- *Tasks:* six for students (register, report a problem with a photo, follow it, report anonymously, read a notification, rate the result), eight for the grievance cell (own queue, status updates with remarks, anonymity, assignment, dashboard, PDF report, deadlines), each linked to its requirements. The time to submit a complaint is measured against NFR-1 (under 2 minutes).
- *Questionnaire:* the ten statements of the System Usability Scale [24], scored 0 to 100 (target 70 or above, NFR-1), and three open questions.
- *Scoring:* `uat/score.js` computes each person's score, the average, task success rates and submission times from the collected answers.

#todo[Run the sessions and enter the real results: number of participants by role, task success, submission times, System Usability Scale score, main problems seen, and what was changed because of them. Requirements that users found wrong or missing go into Chapter 3 first (§3.1.4).]

== Performance

NFR-3 asks for API responses under 1 second with 200 users online at once, and pages that load in under 3 seconds.

*Setup.* The tests ran on 2026-12-12 against the production build in its Docker container (§6.8), with MySQL 8.4 in a second container, on one development machine (4 virtual CPUs, Intel Xeon 2.3 GHz, 16 GB memory). The load generator ran on the same machine, so the results include no internet delay but do share the processor with it. The tests used only test data: `src/backend/scripts/load-test.js` registers 200 test students, each filing 5 complaints, and every run adds more, so the database held between 2,435 and 16,559 complaints. All raw results are in `docs/test-results/`.

*Load.* Each simulated user keeps a connection open. In the *read mix*, students open their list, one of their complaints and their notifications, and every 20th user is the admin reading all complaints and the report figures. In the *write mix*, every user alternates between their list and filing a new complaint. A *stress run* sends requests back to back with no pause, far more than 200 people clicking through pages would; a *paced run* limits all users together to 100 requests per second, one request every 2 seconds per user, which is still busier than real use.

#figure(
  table(
    columns: (1fr, auto, auto, auto, auto, auto, auto),
    table.header([*Run (200 users)*], [*Complaints*], [*Requests/s*], [*Median*], [*99th percentile*], [*Slowest*], [*Errors*]),
    [Stress, read mix, before the fix], [2,435], [206], [923 ms], [2,351 ms], [7,156 ms], [0],
    [Stress, write mix, before the fix], [2,435], [235], [928 ms], [1,800 ms], [2,819 ms], [0],
    [Paced, read mix (final)], [14,059], [100], [55 ms], [389 ms], [664 ms], [0],
    [Paced, write mix (final)], [14,059], [100], [247 ms], [725 ms], [803 ms], [0],
    [Stress, read mix (final)], [16,559], [441], [414 ms], [953 ms], [1,304 ms], [0],
    [Stress, write mix (final)], [16,559], [240], [811 ms], [1,562 ms], [1,697 ms], [0],
  ),
  caption: [API response times with 200 simultaneous users],
) <tab:load>

The first stress run failed NFR-3. Timing each request on its own showed that every endpoint answered in under 10 ms except the report figures (`/reports/summary`), which took 607 ms and blocked the server while it ran. It created a new date formatter for every complaint, once for every month in the chart. With one shared formatter and a single pass over the complaints, the same request took 63 ms on a larger database, and the stress read mix went from 206 to 623 requests per second (the raw results include this run, before compression was added; compression costs some processor time, giving 441 in the final build).

In the final paced runs every request, including 50 new complaints per second, was answered in under 1 second, so NFR-3 is met. Under the stress runs the read mix stays under 1 second for 99% of requests; the write mix does not, because complaint numbers are handed out one at a time from the year's counter (BR-1), which limits the system to about 120 new complaints per second (half of the write mix's 240 requests per second are new complaints). A college of 5,000 students (NFR-11) is expected to file about 20,000 complaints a year, a tiny fraction of that.

*Page loading.* `src/frontend/scripts/page-timing.js` opens five pages five times each in Chromium with an empty cache, and records the time until the page's main heading is shown. It does this on the plain connection and on a throttled connection like a slow mobile network (150 ms delay, 1.6 Mbit/s).

#figure(
  table(
    columns: (1fr, auto, auto, auto),
    table.header([*Page (median of 5)*], [*Plain connection*], [*Slow mobile, before*], [*Slow mobile, after*]),
    [Landing page], [151 ms], [2,794 ms], [1,272 ms],
    [Log in], [108 ms], [2,762 ms], [1,240 ms],
    [Student dashboard], [176 ms], [3,539 ms], [2,012 ms],
    [My complaints], [124 ms], [2,939 ms], [1,413 ms],
    [New complaint form], [134 ms], [3,540 ms], [2,015 ms],
  ),
  caption: [Time until the page content is shown],
) <tab:pageload>

On the slow connection the dashboard and the complaint form first took 3.5 seconds, failing NFR-3. The server sent its files uncompressed, about 530 KB per page. With gzip compression switched on the pages transfer about 200 KB, and every page is shown within 2.1 seconds. "Before" and "after" in @tab:pageload are the same pages and connection, with and without compression.

== Security Check

- *Dependencies.* `npm audit` reported four high-severity problems in two libraries used by the Prisma command-line tool (`deepmerge-ts`, `effect`), which runs migrations. Prisma 7 would fix them but changes its configuration and drivers, so both libraries were instead pinned to their fixed versions (8.0.2 and 3.22.6) with npm overrides; migrations and all tests still pass. On 2026-12-15 `npm audit` finds no problems in the packages the server runs or the web app. It reports 18 moderate ones in packages that only the test tool Jest uses on the developer's machine, with no fix short of changing Jest's major version; they are never deployed.
- *Sessions and logins.* Password changes end other sessions, and failed logins are limited per account (@tab:api-tests, TC-10, TC-11).
- *Headers.* The production server sends a Content Security Policy that allows scripts only from the site itself, HSTS, and frame protection. The browser smoke test of the deployed container (§6.8) found no blocked resources and no console errors.
- *Data access.* Every API request is checked against the user's role, and complaints of other students answer "not found" (NFR-5, TC-5 and the journey tests).

== Deployment Test

The application was built as a Docker image (`Dockerfile`) and started with its database by `docker compose` on 2026-12-12, following `DEPLOY.md`. The checks, all passed:

+ The image builds; the server applies the database migrations on start and reports healthy.
+ The first-time setup script creates the categories, deadlines and admin, and run a second time changes nothing.
+ The browser smoke test (`src/frontend/scripts/smoke-live.js`) registers a student, files a complaint with a photo, downloads it, has the admin open it and download the CSV and PDF reports, and reloads a page deep in the app, with no console errors.
+ After stopping and starting both containers, the complaints and the uploaded files are still there (NFR-8).

The project has not yet been deployed to a public address, because that needs a hosting account in the team's name (Appendix B).
