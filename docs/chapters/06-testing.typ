#import "../template.typ": todo

= Testing

== Testing Strategy

Testing is done at four levels:

- *Unit tests* (Jest) check the business rules that do not need a database, such as the allowed status changes (BR-2), the remark rule (BR-6) and the complaint code format (BR-1).
- *API tests* (Jest and Supertest) send real HTTP requests to the backend, which uses a separate test database (`campusvoice_test`). Before a run, the migrations are applied to it; each test starts from empty tables and creates the users and complaints it needs. The tests refuse to run against any other database.
- *Browser tests* (Playwright) run the main journeys in a real Chromium browser against the running application, check every page with the axe-core accessibility engine, and check the layout on a phone-sized screen.
- *User acceptance testing* with students and staff is planned for Phase 7.

Each test names the requirement it checks (FR-, BR- or NFR- number), so the results can be traced back to Chapter 3.

== Backend API Tests

@tab:api-tests summarises the automated backend tests as run on 2026-12-11 (Node.js 22, MySQL 8.0, local machine).

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Test file*], [*What it checks*], [*Tests*], [*Passed*]),
    [`workflow.test.js`], [Allowed and refused status changes (BR-2), remark rule (BR-6), code format (BR-1)], [21], [21],
    [`auth.test.js`], [Registration, college email domain, password rules, login, deactivated users, profile and password change (FR-1 to FR-5, FR-23, NFR-4)], [11], [11],
    [`complaints.test.js`], [Submitting, codes, auto-assignment, deadlines, urgent and sensitive priority, list scoping and filters, access to other students' complaints, anonymity (FR-6 to FR-12, FR-17, FR-21, BR-1, BR-3 to BR-5, NFR-5)], [14], [14],
    [`workflow-api.test.js`], [Status changes, assignment, forwarding, priority change, withdraw, reopen within and after 7 days, internal notes, insert-only history (FR-10, FR-13, FR-15, FR-16, FR-18 to FR-20, FR-22, BR-2, BR-6 to BR-8)], [17], [17],
    [`uploads.test.js`], [Allowed types, fake file content, size and count limits, protected download (FR-7, NFR-6)], [6], [6],
    [`admin.test.js`], [Categories, staff accounts, user deactivation, admin self-lockout, error format, security headers (FR-2, FR-21, FR-23, BR-4)], [8], [8],
    [`notifications.test.js`], [Who is notified of each event, internal notes, anonymity in messages, mark as read, other users' notifications (FR-26, FR-27, BR-5)], [5], [5],
    [`jobs.test.js`], [Escalation of overdue complaints with its history row and notifications, no double escalation, unassigned complaints, new deadline after an escalated complaint is taken back, only the admin moves an escalated complaint; reminders once per complaint; auto-close after 7 days (FR-28, FR-29, BR-2, BR-3, BR-7)], [8], [8],
    [`email.test.js`], [Notification emails sent once with a link, anonymous students never named, no email to deactivated users, retry after a failed send; email confirmation before login, resent and expired links; password reset, same answer for unknown emails, only a hash of the token stored (FR-1, FR-4, FR-26, FR-27, BR-5)], [10], [10],
    [`reports.test.js`], [Rating only after resolution and only by the owner, change until closed, report figures, date and category filters, CSV contents and formula guard, PDF download, staff figures, deadline settings and their order rule, admin-only access (FR-14, FR-24, FR-30 to FR-33, BR-5)], [11], [11],
    table.cell(colspan: 2)[*Total*], [*111*], [*111*],
  ),
  caption: [Backend API test results],
) <tab:api-tests>

The tests cover 95.1% of statements, 81.0% of branches and 95.9% of functions in the backend code (Jest coverage report, 2026-12-11).

Writing the tests found two defects, both fixed before the results above:

+ *Duplicate complaint codes under load.* Twenty complaints submitted at the same moment made some requests fail, because two requests tried to create the year's counter row at the same time. The counter is now updated atomically (§5.2.4).
+ *Category edit reset other fields.* Editing one field of a category (for example its default priority) reset fields that were not sent, such as "sensitive", to their defaults. This could have removed the High-priority rule from the Ragging/Harassment category (BR-4). Edits now change only the fields sent.

== Browser Tests

The browser tests start the backend on the test database and the frontend development server, reset the test database and fill it with the seed data, and then drive Chromium like a user. Sign-up and password-reset emails are written to a folder, where the tests read them and open their links. @tab:browser-tests lists the tests as run on 2026-12-11. In Phase 5 the 29 tests then available passed in three consecutive runs; after Phase 6 added 10 more and the redesign added one, all 40 passed in a full run.

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Test file*], [*What it checks*], [*Tests*], [*Passed*]),
    [`journey.spec.js`], [A new student registers, confirms the email through the emailed link, raises a complaint with a photo and receives a tracking ID; the hostel warden finds it in the queue, cannot save "Resolved" with a short remark, and resolves it; the student sees the unread notification, opens it and can reopen the complaint; an anonymous complaint shows "Anonymous student" to staff; the grievance cell assigns an unassigned complaint; a student cannot open another student's complaint; the student rates the resolution and the rating reaches staff and reports; the grievance cell reads the reports and downloads the CSV and PDF; the admin changes the deadlines; a student resets a forgotten password from the emailed link], [10], [10],
    [`a11y.spec.js`], [Every page (17, covering all three roles, including reports, password reset and email confirmation) checked with axe-core against WCAG 2.1 A and AA rules, failing on any serious or critical problem; skip link and visible focus; notification panel opened and closed with the keyboard; background decorations hidden from screen readers, not clickable and still under reduced motion], [20], [20],
    [`responsive.spec.js`], [On a phone-sized screen (Pixel 7): no sideways scrolling on 9 pages, including reports; the menu opens, navigates and closes], [10], [10],
    table.cell(colspan: 2)[*Total*], [*40*], [*40*],
  ),
  caption: [Browser test results],
) <tab:browser-tests>

The browser tests found these problems, all fixed before the results above:

+ *Faint step numbers.* The large numbers 01–04 on the landing page did not have enough contrast with the background (axe-core). They now use the secondary text colour (4.8:1).
+ *Logo link name.* The logo link had a spoken name that did not match its visible text, which confuses people who use voice control (axe-core). The visible text is now the name.

One more problem was found while preparing the screenshots: the login limit counted successful logins as well as failed ones, so after ten logins from one address even correct passwords were refused for 15 minutes. On a campus where many students share one internet address, this would have locked students out. Only failed attempts are counted now; this was checked by hand against the running server (12 successful logins accepted, the 11th wrong password refused).

In Phase 6, looking at the phone screenshots of the Reports page showed that the chart bars were out of proportion: the bar length was reduced by a fixed width to leave room for the number, so on a narrow screen short bars looked much shorter than they should. Each bar is now drawn to its true length, with the number placed after it.

== Test Cases

#figure(
  table(
    columns: (auto, 1fr, 1fr, auto),
    table.header([*ID*], [*Test case*], [*Expected result*], [*Result*]),
    [TC-1], [Student submits a complaint with all fields], [Complaint saved; unique ID shown], [Pass (API, browser)],
    [TC-2], [Student submits without a category], [Validation error shown], [Pass (API)],
    [TC-3], [Staff changes status to In Progress], [Status history updated; student notified], [Pass (API, browser); email: Pass (API)],
    [TC-4], [Complaint passes its deadline], [Status set to Escalated; authority notified], [Pass (API)],
    [TC-6], [Student rates a resolved complaint], [Rating saved; staff notified; shown in reports], [Pass (API, browser)],
    [TC-7], [Admin exports the complaint list], [CSV and PDF downloaded; anonymous students hidden], [Pass (API, browser)],
    [TC-8], [User resets a forgotten password], [Link emailed; new password works once], [Pass (API, browser)],
    [TC-5], [Staff opens an anonymous complaint], [Student identity hidden], [Pass (API, browser)],
  ),
  caption: [Test cases (to be extended)],
) <tab:testcases>

"Pass (API)" means the case passed in the automated backend tests of @tab:api-tests; "browser" means it also passed in the browser tests of @tab:browser-tests. All cases will be run again by hand through the user interface in Phase 7.

#todo[Run all test cases through the user interface in Phase 7 and update the Result column.]

== User Acceptance Testing
#todo[Number of participants, tasks given, System Usability Scale score, feedback summary.]
