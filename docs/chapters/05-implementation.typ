#import "../template.typ": todo

= Implementation

== Development Environment

The application was built and tested with the tools in @tab:devtools. Versions are fixed in `src/backend/package.json` and `src/frontend/package.json` (exact versions, no ranges), so every team member installs the same packages.

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*Tool*], [*Version*], [*Used for*]),
    [Node.js], [22 LTS], [Runtime for the API server],
    [Express], [5.3], [HTTP routing and middleware],
    [MySQL], [8.0 (local); 8.4 LTS planned for deployment], [Database],
    [Prisma], [6.19], [Database access and migrations],
    [jsonwebtoken, bcryptjs], [9.0, 3.0], [Login tokens and password hashing (NFR-4)],
    [zod], [4.6], [Validation of every request body and query],
    [multer], [2.5], [File uploads (FR-7)],
    [helmet, cors, express-rate-limit], [9.0, 2.8, 8.7], [Security headers, allowed origins, login rate limit],
    [Nodemailer], [10.6], [Sending email (FR-4, FR-26)],
    [node-cron], [4.6], [Scheduled jobs: escalation, reminders, auto-close, email],
    [PDFKit], [0.20], [PDF summary report (FR-32)],
    [Jest, Supertest], [30.5, 7.3], [Unit and API tests],
    [React, React Router], [19.3, 7.18], [User interface and page routing],
    [Vite, Tailwind CSS], [8.4, 4.3], [Development server, build, styling],
    [Instrument Serif, Inter], [Fontsource 5.3], [Fonts, bundled with the application],
    [Playwright, axe-core], [1.63, 4.14], [Browser tests and accessibility checks],
    [Git], [—], [Version control],
  ),
  caption: [Development tools and versions],
) <tab:devtools>

The source code is in `src/backend/`. It follows a layered structure, so that HTTP handling, business rules and data access stay separate (@tab:backend-layout).

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Folder*], [*Contents*]),
    [`prisma/`], [Schema (identical to `design/schema.prisma`), SQL migrations, test fixtures],
    [`src/config.js`], [Settings read from the `.env` file and business-rule constants (3 files, 5 MB, 20-character remark, 7-day reopen window)],
    [`src/middleware/`], [Authentication and role checks, request validation, file upload checks, error handler],
    [`src/routes/`], [HTTP endpoints: authentication and profile, complaints, attachments, categories and users, reports, deadlines],
    [`src/services/`], [Business logic: complaint use cases, status rules, complaint codes, deadlines, response shaping, notifications, email, one-time links, reports and PDF],
    [`src/jobs/`], [Scheduled jobs: escalation, deadline reminders, auto-close, email sending, and the scheduler that runs them],
    [`tests/`], [Jest and Supertest tests],
    [`scripts/`], [Test-database reset (used by both test suites); `run-job.js` to run one job by hand; `setup-production.js` for first-time setup],
  ),
  caption: [Backend folder structure],
) <tab:backend-layout>

The backend has about 1,950 lines of application code and 1,550 lines of tests, seed data and scripts (counted on 2026-12-11).

== Backend

=== Database Setup

The Prisma schema from the design (§4.5) was used unchanged. `prisma migrate dev` turned it into the first SQL migration, which creates the 11 tables with their foreign keys, unique keys and indexes. The same migration file is applied to the test database before every test run, and will be applied to the production database at deployment (`prisma migrate deploy`), so all three databases always have the same structure.

The setup script (`scripts/setup-production.js`, run with `npm run setup`) adds the configuration the system needs to work: the 10 complaint categories with their default priorities, and the three SLA rules (High 2 days, Medium 5, Low 7; BR-3). It creates the first grievance-cell admin from details given when it is run; the admin then adds the staff accounts, and students register themselves. No sample accounts or complaints are added, so every record in a running system comes from its real users. A separate set of test fixtures (`prisma/test-seed.js`), with test accounts and five test complaints, is used only by the automated browser tests and refuses to run against any database except the test database.

=== Authentication and Roles

Students register with their name, college email, roll number, department and password (FR-1). The server always creates a student account, even if the request asks for another role; staff and admin accounts are created only by an admin (FR-2). An optional setting limits registration to the college's email domain. Passwords must have at least 8 characters with a letter and a number, and are stored only as bcrypt hashes (NFR-4).

Login returns a JSON Web Token valid for 24 hours. The same error message is returned for an unknown email and a wrong password, so the login form cannot be used to find out who has an account. Failed login attempts are limited to 10 per 15 minutes for one account from one address, and to 100 per 15 minutes from one address in total. Successful logins are not counted, and failures are not counted per address alone, because many students reach the server through the same campus internet address and must not lock each other out (§6.2).

Every protected request passes through the `authenticate` middleware, which checks the token and then reloads the user from the database. A user deactivated by an admin is therefore locked out at once, even if their token has not expired. The token also carries the account's token version; changing or resetting the password raises it, so every older session stops working, while the person who changed the password receives a new token and stays logged in. A second middleware, `requireRole`, restricts an endpoint to given roles.

=== Complaint API

The complaint endpoints follow the API design in §4.8. When a student submits a complaint, the server does the following in one database transaction, so a complaint is never saved half-done:

+ Checks the category and works out the priority: a sensitive category (Ragging/Harassment) is always High (BR-4); a complaint marked urgent becomes High and must give a reason (FR-10); otherwise the category's default priority is used.
+ Generates the complaint code (BR-1) and the deadline from the SLA rule for that priority (BR-3).
+ Saves the complaint and its attachments, and writes the first status history row (Submitted).
+ If the category has a responsible staff member, assigns the complaint to them and writes a second history row, Submitted → Under Review, recorded as done by the system (FR-21).

The list endpoint returns only what the caller may see: a student gets their own complaints, a staff member the complaints assigned to them, and an admin all complaints (NFR-5). It supports filters for status, category, priority, assigned staff, date range, overdue complaints and text search, and is paginated. Staff and admin lists are sorted by deadline, so the most urgent work is at the top (FR-17).

A complaint is always addressed by its public code, never by its database id. If a user asks for a complaint they may not see, the server answers "not found" rather than "forbidden", so nobody can find out whether another student's complaint exists.

For anonymous complaints (BR-5), one function shapes every response. It replaces the student's name, email and roll number with "Anonymous student" for everyone except the student who filed it, in the complaint itself, the status timeline and the comments. Students never receive internal staff notes (FR-19).

=== Unique Complaint Code

Codes have the form `CV-2027-000123` and start again from 1 each year (BR-1). A counter row per year is kept in the `complaint_counters` table. The first version used Prisma's `upsert` to create or increase the counter. The concurrency test (§6.2) showed that this fails when two complaints are submitted at the same moment at the start of a year: both requests find no row, both try to create it, and one fails. The counter is now updated with a single MySQL statement, which creates or increases the row atomically and locks it until the transaction ends:

```js
await tx.$executeRaw`
  INSERT INTO complaint_counters (year, lastNumber)
  VALUES (${year}, 1)
  ON DUPLICATE KEY UPDATE lastNumber = lastNumber + 1`;
const counter = await tx.complaintCounter
  .findUnique({ where: { year } });
return formatCode(year, counter.lastNumber);
```

If MySQL still aborts one of two competing transactions because of a deadlock, the transaction is retried up to three times.

=== Status Workflow

The allowed status changes of BR-2 are written as one table in `src/services/workflow.js`, which lists for each status the next statuses and who may make each change (student, staff, admin or the system). Every status change goes through the same check, so the rules cannot be bypassed by calling an endpoint in an unexpected order. A change that is not allowed is refused with the error code `INVALID_TRANSITION` (HTTP 409). Resolving or rejecting needs a remark of at least 20 characters (BR-6; HTTP 422 otherwise).

Each change updates the complaint and adds a row to `status_history` in one transaction. History rows are only ever inserted, never updated or deleted (BR-8), and form the timeline the student sees (FR-12).

Students can withdraw a complaint that is not yet resolved (FR-16), and reopen a resolved complaint within 7 days (FR-15). Reopening moves it back to In Progress, counts the reopening and sets a new deadline. Staff can forward a complaint they cannot handle to the grievance cell (FR-20); it is then unassigned and appears in the admin's list of unassigned complaints, with an internal note giving the reason.

=== File Uploads

A complaint can have up to 3 attachments of up to 5 MB each, in JPG, PNG or PDF format (FR-7). The checks are made in two steps. While the upload is received, multer refuses other declared types and stops at the size and count limits. After the upload, the server reads the first bytes of each file and checks that they match the declared type, so a script renamed to `photo.png` is refused. Files from any failed request are deleted.

Files are stored under random names in a folder that is not served by the web server (NFR-6). They can only be downloaded through `GET /attachments/:id`, which applies the same access rule as the complaint, and are sent as downloads with their original names.

=== Assignment

Complaints in a category with a responsible staff member are assigned automatically when they are submitted. An admin can assign or reassign any open complaint to an active staff member or admin (FR-22); assigning a Submitted complaint moves it to Under Review. Admins also manage categories, including which staff member is responsible for each, and staff and admin accounts (FR-23). A sensitive category is always kept at High priority and cannot be hidden or lose its sensitive flag (BR-4), and an admin cannot deactivate or demote their own account. On the categories page that row shows why it is locked; hiding any other category asks for confirmation first, and a role change is chosen first and then saved, with a warning when it gives grievance-cell access.

A student may file a ragging complaint under the wrong category, for example Hostel. The complaint form therefore asks "Is this about ragging, harassment or bullying?"; answering yes chooses the Ragging/Harassment category and ticks "Raise anonymously". If such a complaint still lands elsewhere, the assigned staff member or an admin can move it to the grievance cell with a short reason (FR-34). It then gets the sensitive category, High priority and a new deadline, the student and the admins are told, and the reason is kept as an internal note.

=== Error Handling

All errors are returned in the format of §4.8: an HTTP status and a JSON object with a stable error code and a readable message, plus the invalid fields for validation errors. Unexpected errors are logged on the server and returned as a general message, so internal details are not shown to users.

=== Not Yet Implemented

Nothing from the requirements is left unbuilt. The features first planned for Phase 6 are described in §5.4 and §5.5, and deployment in §5.6.

== Frontend

The web application is in `src/frontend/`. It is built with React 19, React Router 7 and Tailwind CSS 4, and bundled with Vite 8. It talks to the backend only through the REST API of §4.8; during development Vite forwards every `/api` request to the backend, so both run on the same address in the browser.

=== Visual Design

CampusVoice is designed as an independent product rather than for one institute, so it carries its own name and mark and no college branding. The visual design aims at the look of a modern software product: large, elegant serif headings, a clean sans-serif for everything else, soft white cards on an ice-blue background, and a dark navy navigation bar. It was changed to this "Ice Blue and Tangerine" scheme after Phase 6 (it replaced an earlier editorial design built around one institute's colours). The main decisions are listed in @tab:design-system.

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Element*], [*Decision*]),
    [Colour], [Ice blue `#D9EEF4` as the main background; soft white `#F7FAF8` for cards, forms, statistics and panels; deep navy `#172B46` for text, the navigation bar and borders; tangerine `#FFB17A` only for primary buttons, important actions and highlights; muted blue `#8AB9C9` as a secondary accent. Sage `#DCEFE4` marks success and soft apricot `#FBE8D8` warnings.],
    [Contrast], [Measured with the WCAG formula: navy on ice blue 11.9:1, on soft white 13.6:1 and on tangerine 8.0:1; the secondary text colour `#4A5B73` on ice blue 5.8:1; tangerine on navy 8.0:1. All are above the 4.5:1 minimum for normal text. Tangerine and muted blue are too light for text on the light backgrounds (1.5:1 and 1.8:1), so there they are only used as fills behind navy text. Error messages use a dark red `#9B3A2E` (6.6:1 on soft white).],
    [Typography], [Instrument Serif for headings, in large sizes with a strong size scale; Inter for body text, navigation, forms, tables and figures. Both fonts are bundled with the application (no external font service), so pages work without outside requests.],
    [Spacing and layout], [Generous margins and section padding; dashboards and forms are built from soft white cards with 20 px corners and soft shadows; buttons are fully rounded. Layouts stay deliberately uneven (for example a wide main column beside a narrower side column).],
    [Details], [Very soft tangerine and blue colour fields and blurred light behind the page and the hero; floating question marks (students' concerns) and chat bubbles (conversations with the institution) in navy, blue-grey `#8295A9` and peach, some bubbles with a typing indicator or message lines and a few with a light frosted-glass look; minimal line icons on the three commitment cards; line illustrations drawn in navy with one tangerine accent; and the CampusVoice mark (a tangerine speech bubble with a navy tick). No bright colours outside the palette.],
    [Components], [One set of buttons, form fields, status badges, timelines, cards and panels, used on every page. Keyboard focus is shown by a navy outline on light backgrounds and a tangerine one on navy.],
    [Motion], [Short transitions on buttons and links; the main button rises slightly with a peach glow and its arrow moves forward; cards lift slightly with a light peach glow on hover; a gentle fade-in of sections while scrolling; the background question marks and bubbles drift slowly, each at its own speed and direction. Buttons press in slightly when clicked, app pages change with a short 180 ms fade, and confirmation messages slide in and pause while the pointer is over them. When the user's system asks for reduced motion, all movement stops and only short fades remain.],
  ),
  caption: [Design system],
) <tab:design-system>

=== Status Indicators

Each of the seven statuses has a text label, a colour and its own mark (@tab:status-colours). The marks are an empty circle for Submitted, a half-filled circle for Under Review, a mostly filled circle for In Progress, a solid circle for Escalated, a tick for Resolved, a crossed circle for Rejected and a dashed circle for Withdrawn. The meaning therefore never depends on colour alone, which helps colour-blind users and printed copies. A four-step progress tracker (Submitted, Under Review, In Progress, Resolved) appears on the dashboard, the complaint page and the confirmation screen. Completed stages are navy circles with a tick, the current stage is a tangerine circle with a soft pulsing glow (dark orange when escalated), and later stages are outlined; the connecting lines fill in as the complaint moves on. A rejected or withdrawn complaint shows a crossed circle in the last place. Screen readers hear each stage with "(done)" or "(current)".

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*Status*], [*Colour*], [*Group*]),
    [Submitted], [Tangerine `#FFB17A`], [Pending],
    [Under Review], [Light tangerine `#FBD2B3`], [Pending],
    [In Progress], [Muted blue `#8AB9C9`], [In progress],
    [Escalated], [Soft apricot `#FBE8D8` with a dark orange outline], [Warning],
    [Resolved], [Sage `#DCEFE4`], [Resolved],
    [Rejected], [Blush `#F2C5C5`], [Rejected],
    [Withdrawn], [Light grey `#E5E7EB`], [Closed],
  ),
  caption: [Status colours; the label is always navy text],
) <tab:status-colours>

The decorations are drawn with plain HTML and CSS keyframe animations (no animation library), in one component (`components/Decor.jsx`). They are hidden from screen readers, never receive clicks, sit behind the content, and are placed only in the empty margins of each section; the ones in the side margins appear only on wide screens, and phones show three small ones. An automated check measured every decoration against the text, buttons and cards at five screen widths (1440, 1280, 1024, 768 and 390 pixels) and found no overlap.

Since the design critique of 2026-12-19, the progress track marks a step as done only when the complaint's history shows it was reached. An escalated complaint is shown on the last step it reached, with the line "Now with the grievance cell" and a short explanation of what happens next, rather than as a separate step.

=== Pages

The application has a public part and a signed-in part. The signed-in part has a navigation bar that changes with the role, a notification panel and an account menu; on phones, the navigation folds into a menu button.

- *Landing page* (@fig:screen-landing, @fig:screen-landing-mobile): a navy navigation bar with three links, Log in and Get started; a split hero with the headline "Every voice on campus deserves an answer", a short explanation, one main tangerine button (Raise a complaint) and a preview of the student dashboard; two cards, *Student portal* and *Staff portal*, shown to visitors who are not logged in; three cards for confidentiality, accountability and transparency; how the process works; the meaning of each status on a navy band; and the privacy commitment for sensitive complaints on a tangerine panel.
- *Login pages* (@fig:screen-login, @fig:screen-portal-student, @fig:screen-portal-admin, @fig:screen-portal-staff; FR-3): the login page (`/login`) offers two equal buttons, *Student Login* (tangerine) and *Admin Login* (navy), each with a line icon, a one-line description and an arrow that moves on hover; a quieter link leads faculty and staff to *Staff Login*. Each button opens a login page of its own (`/student`, `/admin`, `/staff`) that explains what that role can do. Each login page accepts only its own role: another account is not signed in, and the page names the right login instead (for example, a student on *Admin Login* is pointed to *Student Login*). This is a front-door check only; the server still checks the role on every page and request. A visitor sent to log in from a protected page returns to that page after logging in. The home page also shows the student and staff logins to visitors who are not logged in.
- *Login and registration*: students register with their college email and roll number and confirm the address through an emailed link; staff accounts are created by the grievance cell. Pages for a forgotten password, a new password and email confirmation complete this part.
- *Student overview* (@fig:screen-student): a greeting, the number of open complaints, the latest complaint with its progress and last remark, recent notifications and the full list.
- *New complaint* (@fig:screen-new): category, title, description, location and up to three attachments, checked in the browser for type and size before upload; options to raise it anonymously or mark it urgent with a reason. A sensitive category shows a note that it goes straight to the grievance cell. After submission, the tracking ID is shown in large type, with a button to copy it.
- *Complaint page* (@fig:screen-detail-student, @fig:screen-detail-staff): progress bar, description, attachments, timeline with remarks, conversation and a side panel. The side panel shows what the current user may do: students can reopen, mark as urgent or withdraw; staff can change the status (a remark of at least 20 characters is required before Resolved or Rejected can be saved), reply, write internal notes or forward the complaint; the grievance cell can also assign it and change its priority.
- *Staff queue* (@fig:screen-staff): five figure cards (open, overdue, due within 24 hours, resolved this month, average rating) and the open complaints assigned to the staff member, with overdue and due-today complaints in a separate "Needs attention today" card.
- *Grievance cell overview* (@fig:screen-admin): a navy card with the number of open complaints and those past their deadline, a card for each status, and cards listing complaints waiting to be assigned and escalated complaints.
- *Complaint list*: one page for all roles, with search, filters for status, priority, category, assignment and overdue complaints, and pagination. Filters are kept in the address, so a filtered view can be bookmarked.
- *People and categories* (@fig:screen-categories): the grievance cell creates staff accounts, changes roles, deactivates accounts, sets each category's default priority, responsible person and visibility, and sets the deadline for each priority (@fig:screen-deadlines).
- *Reports* (@fig:screen-reports): the grievance cell's charts and downloads, described in §5.5.
- *Profile*: name, department, phone and password.

The screenshots in this section were taken during development with demonstration data (marked "[DEMO]"), which has since been removed from the system; they are not real complaints. The login pages (2026-12-21) contain no complaint data.

#figure(image("../figures/screens/landing.png", width: 100%), caption: [Landing page (desktop)]) <fig:screen-landing>

#figure(image("../figures/screens/landing-mobile.png", width: 42%), caption: [Landing page on a phone]) <fig:screen-landing-mobile>

#figure(image("../figures/screens/login.png", width: 100%), caption: [Login page: Student Login and Admin Login]) <fig:screen-login>

#figure(image("../figures/screens/portal-student.png", width: 100%), caption: [Student Login page]) <fig:screen-portal-student>

#figure(image("../figures/screens/portal-admin.png", width: 100%), caption: [Admin Login page]) <fig:screen-portal-admin>

#figure(image("../figures/screens/portal-staff.png", width: 100%), caption: [Staff Login page]) <fig:screen-portal-staff>

#figure(image("../figures/screens/student-dashboard.png", width: 100%), caption: [Student overview]) <fig:screen-student>

#figure(image("../figures/screens/new-complaint.png", width: 100%), caption: [New complaint form]) <fig:screen-new>

#figure(image("../figures/screens/complaint-detail-student.png", width: 100%), caption: [Complaint page as seen by the student, with the option to reopen]) <fig:screen-detail-student>

#figure(image("../figures/screens/complaint-detail-staff.png", width: 100%), caption: [Complaint page as seen by the assigned staff member]) <fig:screen-detail-staff>

#figure(image("../figures/screens/staff-queue.png", width: 100%), caption: [Staff queue]) <fig:screen-staff>

#figure(image("../figures/screens/admin-overview.png", width: 100%), caption: [Grievance cell overview]) <fig:screen-admin>

#figure(image("../figures/screens/admin-categories.png", width: 100%), caption: [Category settings]) <fig:screen-categories>

=== Accessibility and Responsiveness

- Every form field has a visible label; hints and error messages are linked to their field so screen readers read them together, and errors returned by the server are shown next to the field they concern.
- Keyboard users get a visible red focus outline on every control, a "Skip to content" link, and popovers (notifications, account menu) that close with Escape and return focus to their button.
- Confirmations such as "Status updated" are announced to screen readers through a polite live region.
- Layouts change at three widths (phone, tablet, desktop). On phones, tables become stacked lists and the navigation becomes a menu.
- The automated checks of §6.3 found no serious accessibility problems on any page and no sideways scrolling on a phone-sized screen.

=== Sign-in Token

After login, the token is kept in the browser's local storage and sent with every request. This is simple and works with file downloads through the API, but a script injected into the page could read it. React escapes all text it displays, the API sets strict security headers, and no third-party scripts are loaded, which keeps this risk low. Moving the token to an HTTP-only cookie is listed as future work.

== Notifications and Escalation

=== In-app Notifications

In-app notifications (FR-26, FR-27) were built in Phase 5, earlier than planned, because the notification panel is part of the user interface. A notification row is written in the same database transaction as the change it reports, so a notification is never lost or sent for a change that failed. @tab:notifications lists who is notified.

#figure(
  table(
    columns: (1fr, 1fr),
    table.header([*Event*], [*Who is notified*]),
    [New complaint], [The responsible staff member, or all grievance cell members if the category has no responsible person],
    [Status change], [The student; also the assigned staff member if someone else made the change],
    [Assignment by the grievance cell], [The new assignee; the student if the status moves to Under Review],
    [Forwarded by staff], [All grievance cell members],
    [Reply by staff], [The student (internal notes notify nobody)],
    [Comment by the student], [The assigned staff member],
    [Withdrawn or reopened], [The assigned staff member],
  ),
  caption: [In-app notifications],
) <tab:notifications>

Messages name the complaint by its tracking ID and title only, never the student, so they are safe to show for anonymous complaints (BR-5). Nobody is notified of their own action. The notification panel in the navigation bar shows the number of unread notifications, refreshes every minute, and opens the complaint when a notification is clicked.

Phase 6 added four more notifications: a complaint is escalated (to the student, the assigned staff member and the grievance cell), a deadline is one day away (to the assigned staff member, FR-29), and a student rates a resolved complaint (to the staff member who resolved it).

=== Email

Every notification is also sent by email (FR-26, FR-27). Emails are not sent inside the request that causes them. Instead, a job runs every minute, picks up notifications that have not been emailed yet, marks each one as taken, sends it, and records the time. If sending fails, the mark is removed and the email is tried again a minute later; notifications older than a day are not emailed, so a long mail outage does not produce a flood of stale messages. This keeps every request fast and means a broken mail server never makes a complaint fail to save.

Nodemailer sends the emails through the college mail server, set by `SMTP_URL` in the `.env` file. During development and testing no mail server is needed: emails are written as files to a folder (`tmp-mail/`), or kept in memory for the automated tests, so the tests can open them and follow their links. Each email repeats the notification text, names the complaint by its tracking ID and title, and has one button that opens the complaint (@fig:screen-email). Like in-app notifications, emails never name the student of an anonymous complaint (BR-5).

#figure(image("../figures/screens/email-notification.png", width: 70%), caption: [Status-change email (demonstration data)]) <fig:screen-email>

The same mail service sends two account emails:

- *Email confirmation* (FR-1): with verification switched on (`REQUIRE_EMAIL_VERIFICATION=true`, the default in `.env.example`), a new student receives a link and cannot log in until they open it. The link is valid for 48 hours and can be sent again from the login page.
- *Password reset* (FR-4): the "Forgot your password?" page sends a link valid for 60 minutes. Opening it lets the user choose a new password; it also confirms the email address.

Both links contain a random 32-byte token. Only a SHA-256 hash of the token is stored, so a copy of the database cannot be used to reset anyone's password. A token works once, and asking for a new link cancels the old one. The pages that send these links always give the same answer, whether or not the email belongs to an account, so they cannot be used to find out who is registered.

=== Scheduled Jobs

node-cron runs four jobs inside the API server, at times in Indian Standard Time (@tab:jobs). Each job can also be run by hand with `node scripts/run-job.js <name>`.

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*Job*], [*When*], [*What it does*]),
    [Escalation (FR-28)], [06:00 daily, and at start-up], [Finds complaints that are Under Review or In Progress with a deadline in the past, moves them to Escalated with the remark "Deadline passed; escalated to the grievance cell automatically", and notifies the student, the assigned staff member and the grievance cell.],
    [Auto-close (BR-7)], [06:15 daily, and at start-up], [Closes resolved complaints 7 days after resolution. A closed complaint can no longer be reopened or re-rated.],
    [Reminders (FR-29)], [09:00 daily], [Reminds the assigned staff member of each complaint due within the next 24 hours, at most once a day per complaint.],
    [Email], [Every minute], [Sends the emails for new notifications, as described above.],
  ),
  caption: [Scheduled jobs],
) <tab:jobs>

Escalation and auto-close also run once when the server starts, so a server that was switched off at 6:00 does not wait a whole day. Every job is safe to run twice: each change is made only if the complaint is still in the expected state, so a complaint is never escalated or closed twice, even if a staff member changes it at the same moment. Escalation goes through the same status table as every other change (§5.2.5), recorded as done by the system.

When the grievance cell moves an escalated complaint back to In Progress, the complaint gets a new deadline from its priority; otherwise it would be escalated again the next morning.

== Feedback, Dashboard and Reports

The screenshots in this section were taken during development, with 45 demonstration complaints spread over five months so that the charts had something to show. Every demonstration complaint and remark was marked "[DEMO]", and this data has since been removed from the system. *The figures in these screenshots are not results of the system's use.*

=== Feedback

When a complaint is resolved, the student's complaint page asks "How did we do?" (@fig:screen-feedback). The student picks a rating from 1 (very poor) to 5 (excellent) and may add a comment (FR-14). The five choices are a group of radio buttons, so they work with the keyboard and screen readers. The staff member who resolved the complaint is notified and sees the rating on the complaint page.

The student can change the rating until the complaint is closed, 7 days after resolution (BR-7). This is a change from the design, where a rating could be given only once: a student who reopens a complaint and then gets a better answer can now say so.

#figure(image("../figures/screens/complaint-feedback.png", width: 100%), caption: [Rating a resolved complaint (demonstration data)]) <fig:screen-feedback>

=== Reports Page

The grievance cell's Reports page (@fig:screen-reports) shows the figures of FR-30 for a chosen period (last 30 days, 90 days, year, all time or chosen dates) and category (FR-31). The filters sit in one row above the charts and are kept in the address, so a report can be bookmarked. While new figures load, the old ones stay on screen, slightly faded, so the page does not jump.

- *Key figures:* total complaints, open, overdue, average resolution time, share resolved within the deadline, and average rating.
- *Complaints by category* and *by status*, as horizontal bars with the number at the end of each bar.
- *Submitted and resolved by month*, as pairs of columns for the last 12 months.
- *Ratings*, as the number of complaints given each rating from 1 to 5.

The charts are built from plain HTML and CSS in the application's own style, not with a chart library, so they use the same fonts and colours as the rest of the system and add nothing to the page size. Bars are thin with a hairline grid. Pointing at a bar, or reaching it with the Tab key, shows its exact figures, and screen readers read the same figures. Every chart has a "Show as a table" option with the same numbers, so nothing depends on colour or on seeing the chart.

The two colours for submitted and resolved complaints (blue `#1F74A0` and dark orange `#C4682B`, deeper shades of the muted blue and tangerine) were checked with a palette checker for contrast against both background colours and for the difference between them under the common forms of colour blindness. The palette's own tangerine and muted blue are too light to show data on the light backgrounds.

#figure(image("../figures/screens/admin-reports.png", width: 88%), caption: [Reports page (demonstration data)]) <fig:screen-reports>

=== Exports

Two buttons on the Reports page download the current selection (FR-32):

- *CSV:* one row per complaint with its tracking ID, title, category, priority, status, student and roll number, assignee, dates of submission, deadline, resolution and closing, whether it is overdue, and its rating. Anonymous complaints show "Anonymous student" (BR-5). The file opens correctly in Excel, including names in other scripts, and cells that start with characters Excel would treat as a formula are made harmless.
- *PDF:* a short summary generated on the server with PDFKit, with the key figures and tables by status, category, month and rating.

=== Staff Figures and Deadlines

The staff queue shows each staff member their own figures (FR-33): open, overdue and due today, resolved this month and their average rating (@fig:screen-staff).

The grievance cell sets the deadline in days for each priority on the Categories page (FR-24, @fig:screen-deadlines). A High-priority deadline may not be longer than a Medium one, nor Medium longer than Low. New deadlines apply to complaints submitted afterwards; complaints already open keep the deadline they were given.

#figure(image("../figures/screens/admin-deadlines.png", width: 100%), caption: [Deadline settings]) <fig:screen-deadlines>

== Deployment

In production the API server also serves the built web app, so the whole system is one program and one database. `npm run build` turns the React code into static files with content-hashed names; when `STATIC_DIR` points to them, Express sends them with a one-year cache (their names change whenever their content does) and answers every other address outside `/api` with `index.html`, so the React router can show the page. All answers are gzip-compressed, which cut a page from about 530 KB to about 200 KB (§6.6).

The `Dockerfile` builds this in two stages: the first builds the web app, the second installs only the server's production packages and copies the built files in. The container runs as an unprivileged user, applies any new database migrations when it starts (they only add, never delete), and reports its health through `/api/v1/health`. `docker-compose.yml` starts it together with MySQL 8.4, keeping the database and the uploaded files in volumes that survive restarts and updates.

All settings come from environment variables, listed with comments in `.env.production.example`: the database address, the signing secret (at least 32 characters, or the server refuses to start), the public address used in email links, the mail server, and whether email confirmation and a college email domain are required. A first-time setup script (`npm run setup:prod`) creates the complaint categories, the deadlines and the first grievance-cell admin, without any demo data, and changes nothing when run again. The steps for a college server and for a hosting platform are in `DEPLOY.md`.

#todo[Hosting platform and live address, once the team has chosen and set up a host (`DEPLOY.md`, Option A or B).]
