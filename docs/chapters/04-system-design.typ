#import "../template.typ": todo

= System Design

This chapter turns the requirements of Chapter 3 into a design: the architecture, the behaviour of each user (use cases), the flow of data, the database, the complaint life cycle, the user interface and the API. Requirement IDs (FR, BR, NFR) refer to Chapter 3.

== System Architecture

CampusVoice uses a three-tier architecture (@fig:architecture). The *presentation tier* is a React single-page application that runs in the browser and talks to the server only through a JSON REST API over HTTPS. The *application tier* is a Node.js and Express server: requests pass through middleware that checks the login token, the user's role and the input, and then reach service modules that hold the business rules. A scheduler inside the same server runs the daily escalation, reminder and auto-close jobs. The *data tier* is a MySQL database accessed through the Prisma ORM, plus a private folder for attachments. Notification emails go out through an SMTP email service.

#figure(image("../figures/architecture.svg", width: 100%), caption: [System architecture]) <fig:architecture>

Keeping the tiers separate means the user interface can change, or a mobile app can be added later, without touching the business rules or the database (NFR-10).

== Use Case Diagram

@fig:usecase shows the three actors and what each can do. Students submit and follow complaints; submitting anonymously and attaching files are optional extensions of submitting. The admin (grievance cell) works through its queue, updates statuses and adds comments, and also manages accounts, categories and deadlines, assigns complaints among its members and views reports. There is no separate staff actor (decided 2026-12-21). A system timer triggers escalation. Every status update and escalation includes sending notifications.

#figure(image("../figures/usecase.svg", height: 80%), caption: [Use case diagram]) <fig:usecase>

== Data Flow Diagrams

=== Level 0 DFD

The context diagram (@fig:dfd0) treats CampusVoice as a single process and shows the data it exchanges with students, the admin (grievance cell) and the email service.

#figure(image("../figures/dfd0.svg", width: 90%), caption: [Level 0 data flow diagram (context diagram)]) <fig:dfd0>

=== Level 1 DFD

@fig:dfd1 breaks the system into eight processes and six data stores. A complaint enters through process 2.0, is assigned by category in 3.0, changes status in 4.0 or 6.0, and every change is logged in D3 and announced by 5.0. Process 8.0 reads complaints, history and feedback to build the admin reports. External entities marked \* are drawn a second time to avoid crossing lines.

#figure(image("../figures/dfd1.svg", width: 95%), caption: [Level 1 data flow diagram]) <fig:dfd1>

== ER Diagram

@fig:er shows the entities and their relationships. A user (student) files many complaints, and a user (grievance cell member, role admin) is assigned many complaints and is responsible for one or more categories. Each complaint belongs to one category and has many status history records, comments, attachments and notifications, and at most one feedback record. The SLA rules set each complaint's deadline from its priority.

#figure(image("../figures/er.svg", width: 100%), caption: [Entity relationship diagram]) <fig:er>

== Database Schema

The schema has 11 tables. @tab:schema-summary lists them, and the following tables give the columns of the four central ones. The full schema, ready to use in implementation, is in `design/schema.prisma`.

#figure(
  table(
    columns: (auto, 1fr, auto),
    table.header([*Table*], [*Purpose*], [*Requirements*]),
    [users], [Students and grievance cell members (admins) with role and login details], [FR-1–FR-5, FR-23],
    [auth\_tokens], [Email verification and password reset tokens], [FR-1, FR-4],
    [categories], [Complaint categories, default priority and responsible grievance cell member], [FR-21, FR-23, BR-4],
    [sla\_rules], [Resolution days for each priority], [FR-24, BR-3],
    [complaint\_counters], [Last number used per year for complaint codes], [BR-1],
    [complaints], [One row per complaint], [FR-6–FR-16],
    [status\_history], [Every status change; insert only], [FR-12, BR-8],
    [comments], [Comments and the grievance cell's internal notes], [FR-13, FR-19],
    [attachments], [Uploaded file details (files stored outside the web root)], [FR-7, NFR-6],
    [notifications], [In-app notifications and email delivery status], [FR-26–FR-29],
    [feedback], [Student rating and comment after resolution], [FR-14],
  ),
  caption: [Database tables],
) <tab:schema-summary>

#let coltable(rows) = table(
  columns: (auto, auto, 1fr),
  table.header([*Column*], [*Type*], [*Description*]),
  ..rows.flatten(),
)

#figure(coltable((
  ([id], [INT, PK], [Auto-increment key]),
  ([code], [VARCHAR(20), unique], [Public complaint ID, e.g. CV-2027-000123 (BR-1)]),
  ([student\_id], [INT, FK → users], [Student who filed it; hidden from the grievance cell if anonymous (BR-5)]),
  ([category\_id], [INT, FK → categories], [Complaint category]),
  ([assigned\_to\_id], [INT, FK → users, null], [Grievance cell member responsible]),
  ([title], [VARCHAR(150)], [Short summary]),
  ([description], [TEXT], [Full description]),
  ([location], [VARCHAR(150), null], [Where the problem is]),
  ([priority], [ENUM(LOW, MEDIUM, HIGH)], [Sets the deadline (BR-3)]),
  ([priority\_reason], [VARCHAR(255), null], [Why the student raised the priority]),
  ([status], [ENUM(7 values)], [SUBMITTED, UNDER\_REVIEW, IN\_PROGRESS, ESCALATED, RESOLVED, REJECTED, WITHDRAWN]),
  ([is\_anonymous], [BOOLEAN], [Anonymous complaint (FR-8)]),
  ([due\_at], [DATETIME], [Deadline; checked by the escalation job]),
  ([resolved\_at, closed\_at], [DATETIME, null], [Resolution time and final closure (BR-7)]),
  ([reopen\_count], [INT], [Times the student reopened it]),
  ([created\_at, updated\_at], [DATETIME], [Timestamps]),
)), caption: [Table `complaints`]) <tab:complaints>

#figure(coltable((
  ([id], [INT, PK], [Auto-increment key]),
  ([name], [VARCHAR(100)], [Full name]),
  ([email], [VARCHAR(150), unique], [College email, used to log in]),
  ([password\_hash], [VARCHAR(100)], [bcrypt hash (NFR-4)]),
  ([role], [ENUM(STUDENT, STAFF, ADMIN)], [Decides which pages and API calls are allowed. STAFF is kept only so that accounts created before 2026-12-21 still load; such accounts cannot log in]),
  ([roll\_no], [VARCHAR(30), unique, null], [Students only]),
  ([department, phone], [VARCHAR, null], [Profile details]),
  ([is\_active], [BOOLEAN], [Deactivated users cannot log in]),
  ([token\_version], [INT, default 0], [Raised when the password changes; sessions signed with an older value are refused (NFR-4)]),
  ([email\_verified\_at], [DATETIME, null], [Set when the email is verified]),
)), caption: [Table `users`]) <tab:usertable>

#figure(coltable((
  ([id], [INT, PK], [Auto-increment key]),
  ([name], [VARCHAR(60), unique], [e.g. Hostel, Library, Ragging/Harassment]),
  ([default\_priority], [ENUM], [Priority given to new complaints]),
  ([is\_sensitive], [BOOLEAN], [Ragging/harassment rules apply (BR-4)]),
  ([staff\_id], [INT, FK → users, null], [Grievance cell member who receives new complaints (FR-21); the column keeps its original name]),
  ([is\_active], [BOOLEAN], [Inactive categories are hidden from the form]),
)), caption: [Table `categories`]) <tab:categories>

#figure(coltable((
  ([id], [INT, PK], [Auto-increment key]),
  ([complaint\_id], [INT, FK → complaints], [Complaint concerned]),
  ([from\_status], [ENUM, null], [Previous status (null for the first record)]),
  ([to\_status], [ENUM], [New status]),
  ([changed\_by\_id], [INT, FK → users, null], [Who changed it; null means the system (escalation)]),
  ([remark], [TEXT, null], [Remark shown to the student]),
  ([created\_at], [DATETIME], [When it changed]),
)), caption: [Table `status_history`]) <tab:history>

Indexes support the three most frequent queries: the escalation job (status, due date), a member's queue (assignee, status) and the student's list (student, date).

== Complaint Status Workflow

@fig:status shows how a complaint moves between statuses, following business rule BR-2. Dashed red arrows are automatic escalations; dotted arrows are withdrawals by the student. Every arrow writes a record to `status_history` and sends a notification.

#figure(image("../figures/status.svg", width: 100%), caption: [Complaint status state diagram]) <fig:status>

#figure(
  table(
    columns: (auto, 1fr, auto),
    table.header([*Status*], [*Meaning*], [*Set by*]),
    [Submitted], [Complaint received and ID generated], [System],
    [Under Review], [The assigned grievance cell member is checking the complaint], [System on assignment],
    [In Progress], [Action is being taken], [Admin],
    [Escalated], [Deadline passed; sent to the grievance cell], [System],
    [Resolved], [Issue fixed; student can rate it or reopen it within 7 days], [Admin],
    [Rejected], [Complaint invalid or duplicate, with reason], [Admin],
    [Withdrawn], [Student no longer needs it], [Student],
  ),
  caption: [Complaint statuses],
) <tab:status>

== User Interface Design

The interface is designed mobile-first for students, who mostly use phones, and as a desktop layout for the grievance cell, which works at office computers (NFR-2). Figures @fig:wf1[] to @fig:wf6[] show low-fidelity wireframes of the six main screens.

#grid(columns: (1fr, 1fr), gutter: 12pt,
  [#figure(image("../figures/wireframe-1.svg", height: 30%), caption: [Login]) <fig:wf1>],
  [#figure(image("../figures/wireframe-2.svg", height: 30%), caption: [Student: my complaints]) <fig:wf2>],
)
#grid(columns: (1fr, 1fr), gutter: 12pt,
  [#figure(image("../figures/wireframe-3.svg", height: 32%), caption: [Student: new complaint]) <fig:wf3>],
  [#figure(image("../figures/wireframe-4.svg", height: 32%), caption: [Student: complaint detail and timeline]) <fig:wf4>],
)
#figure(image("../figures/wireframe-5.svg", width: 100%), caption: [Grievance cell member: own complaint queue]) <fig:wf5>
#figure(image("../figures/wireframe-6.svg", width: 100%), caption: [Admin dashboard]) <fig:wf6>

Design choices: the complaint form fits on one phone screen and needs only three fields (NFR-1); statuses use the same labels everywhere; overdue complaints are shown first in a member's queue; anonymous complaints show "Anonymous student" in place of a name (BR-5).

== API Design

The frontend and backend communicate through a REST API under `/api/v1`. @tab:api lists the main endpoints; the complete list with roles, filters and error codes is in `design/api.md`.

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Method*], [*Endpoint*], [*Roles*], [*Req.*]),
    [POST], [/auth/register, /auth/login, /auth/verify-email, /auth/resend-verification], [Public], [FR-1, FR-3],
    [POST], [/auth/forgot-password, /auth/reset-password], [Public], [FR-4],
    [POST], [/complaints], [Student], [FR-6–FR-10],
    [GET], [/complaints (filtered by role)], [All], [FR-11, FR-17, FR-25],
    [GET], [/complaints/:code], [Owner, assignee, admin], [FR-12],
    [PATCH], [/complaints/:code/status], [Admin], [FR-18],
    [PATCH], [/complaints/:code/assign], [Admin], [FR-22],
    [POST], [/complaints/:code/mark-sensitive], [Admin], [FR-34],
    [POST], [/complaints/:code/comments], [All], [FR-13],
    [POST], [/complaints/:code/feedback], [Student], [FR-14],
    [POST], [/complaints/:code/reopen, /withdraw], [Student], [FR-15, FR-16],
    [GET], [/notifications], [All], [FR-26],
    [GET/POST/PATCH], [/users, /categories], [Admin], [FR-21, FR-23],
    [GET/PUT], [/sla-rules], [Admin], [FR-24],
    [GET], [/reports/summary, /reports/export.csv, /reports/export.pdf], [Admin], [FR-30–FR-32],
  ),
  caption: [Main API endpoints],
) <tab:api>

== Security Design

- *Authentication:* passwords hashed with bcrypt; login returns a signed JSON Web Token valid for 24 hours (NFR-4). The token carries the user's token version, so changing or resetting a password signs out every other open session.
- *Authorization:* every endpoint checks the role and ownership; requests for another student's complaint return "not found", so its existence is not revealed (NFR-5).
- *Anonymity:* the API removes the student's name, email and roll number from every response to the grievance cell when a complaint is anonymous (BR-5).
- *Uploads:* only JPG, PNG and PDF up to 5 MB; files are renamed, stored outside the public folder and served only through the API (NFR-6).
- *Audit trail:* `status_history` is insert-only, so the full history of every complaint is kept (BR-8).
- *Transport:* HTTPS only in deployment.

#todo[Record the outcome of the design review with the guide (Milestone M3) and any changes made.]
