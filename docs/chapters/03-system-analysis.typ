#import "../template.typ": todo

= System Analysis

This chapter is the Software Requirements Specification (SRS) for CampusVoice. It describes the existing process, the proposed system, its users, its functional and non-functional requirements and the rules it enforces, and shows that the project is feasible.

== Requirements Gathering

The requirements in this chapter come from three sources: the published studies reviewed in Chapter 2, the national regulations on student grievances that apply to the institute, and the existing verbal process described in Section 3.2. No survey or interviews of students and staff were carried out; Section 3.1.4 explains how the requirements will be checked instead.

=== Published Studies

The 21 papers in Chapter 2 include complaint systems built for colleges, universities and hostels, and studies of how students experience complaint handling. @tab:req-sources shows the evidence behind each major requirement.

#figure(
  text(size: 10pt, table(
    columns: (1fr, 1.6fr),
    table.header([*Requirement*], [*Evidence*]),
    [Online submission, unique complaint ID and status tracking (FR-6, FR-9, FR-11, FR-12)], [Web portals that replaced manual handling were faster and more accurate [5]; Indian portals let students track each grievance [7], [15]; hostel students report and track damage online [20]. Required by AICTE and UGC [22], [23].],
    [Routing to the responsible grievance cell member by category (FR-21, FR-22)], [Grievances are sent to the right authority [7], [15]. Automatic classification [14], [21] is left as future scope.],
    [Attachments and photos (FR-7)], [Document upload [12]; photo complaints [19].],
    [Notifications at every change (FR-26, FR-27)], [An Android app with push notifications replaced paper forms and email [2].],
    [Deadlines and automatic escalation (BR-3, FR-28)], [Only 44.9% of IGNOU learners said the online portal solved grievances in reasonable time, though 67.4% found it effective [8]. Few systems measure resolution time (Chapter 2). AICTE and UGC set a 15-day limit for referring a complaint to the grievance committee [22], [23].],
    [Anonymous complaints and special handling of harassment (FR-8, BR-4, BR-5)], [Anonymous reporting and tamper-proof records protect complainants' identities [13], [17]. Harassment and victimisation of a student are grievances under both regulations [22], [23].],
    [Remark on resolution and a rating by the student (BR-6, FR-14)], [Fair process, outcome and treatment drive student satisfaction [16].],
    [Visible progress (status timeline, FR-12)], [A college complaint system added a progress bar and other game elements to keep students engaged [11].],
    [Dashboard and reports (FR-30 to FR-32)], [Evaluation studies measure effectiveness and delays [8], [9]; a verbal process records neither.],
  )),
  caption: [Sources of the main requirements],
) <tab:req-sources>

=== Applicable Regulations

Two national regulations set out how institutes must handle student grievances.

- *AICTE (Redressal of Grievance of Students) Regulations, 2019* [22] apply to AICTE-approved technical institutes. Each institute must have an online portal where an aggrieved student can submit a grievance, and must refer each complaint received on the portal to its Student Grievance Redressal Committee (SGRC), with its comments, within 15 days (clause 8). The committee is chaired by the principal and must report to the institute and the student within 15 days of receiving the complaint; a student who disagrees can appeal to an ombudsperson within 15 days, who should resolve it within 30 days (clauses 5 to 7).
- *UGC (Redressal of Grievances of Students) Regulations, 2023* [23] apply to all higher education institutions under the University Grants Commission and replace its 2019 regulations. They contain the same online-portal and 15-day referral rules (clause 8), require every institution to set up as many SGRCs as it needs, which report preferably within 15 working days, and require each university to appoint an ombudsperson who hears appeals against their decisions (clauses 5 and 6).

Both regulations define a grievance by the same list, which includes admission irregularities, excess fees and delayed refunds, delays in examinations or results, unfair evaluation, missing student amenities, discrimination, and harassment or victimisation of a student (clause 2 of the AICTE and clause 3 of the UGC regulations). The details above were checked against the texts as published in the Gazette of India.

CampusVoice serves as the online portal both regulations require, and the complaint categories of §3.4 cover the grievances they list. Its deadlines (2 to 7 days, BR-3) and daily escalation (FR-28) mean that a complaint not resolved in time is escalated to the whole grievance cell well within the 15-day limit for referral. The grievance cell, which plays the part of the SGRC, is represented by the admin role and handles every complaint itself (decided 2026-12-21; there is no separate staff role); appeals to the ombudsperson take place outside the system.

=== Existing Process

The existing process in Section 3.2 is taken from the problem statement of this project. It matches the manual or missing complaint handling reported in comparable institutions [5], [12].

=== Validation and Limitations

Because no survey was carried out, the requirements have not yet been confirmed by students and the grievance cell. They are checked in two ways:

+ The guide reviews this specification before design is finalised (Milestone M2).
+ Students and grievance cell members use the working system during user acceptance testing in Phase 7 (Section 6.5). Any requirement they find wrong or missing is recorded there and changed in this chapter.

== Existing System

Students report complaints verbally to teachers, class coordinators, hostel wardens or office staff. The existing process has these drawbacks:

- *No record:* complaints are not written down, so they are lost or forgotten.
- *No ownership:* no one person is responsible for a complaint, and there is no deadline.
- *No visibility:* students cannot see progress and must follow up in person.
- *Fear of exposure:* students hesitate to report ragging, harassment or complaints against staff, because they are identified.
- *No data:* the administration cannot tell how many complaints arrive, of what kind, or how long they take to resolve.


== Proposed System

CampusVoice replaces verbal reporting with a web application used through a browser on a phone or computer. A student submits a complaint, which gets a unique ID and is routed by category to the grievance cell member responsible for it. The student follows the complaint through its statuses and is notified at each change. Complaints that pass their deadline are escalated to the grievance cell automatically, and the student rates the resolution at the end. The administration sees all complaints on a dashboard.

=== Advantages over the existing system

#figure(
  table(
    columns: (auto, 1fr, 1fr),
    table.header([*Aspect*], [*Existing (verbal)*], [*CampusVoice*]),
    [Record], [None], [Every complaint stored with a unique ID],
    [Ownership], [Unclear], [Assigned to one grievance cell member by category],
    [Progress], [Student must ask in person], [Status visible online; notification at each change],
    [Deadlines], [None], [Deadline by priority; automatic escalation],
    [Sensitive issues], [Student is identified], [Anonymous option],
    [Accountability], [None], [Full status history with who changed what and when],
    [Data for management], [None], [Dashboard and reports],
  ),
  caption: [Existing system compared with CampusVoice],
) <tab:compare>

== User Classes

#figure(
  table(
    columns: (auto, 1fr, auto),
    table.header([*User*], [*Description and main tasks*], [*Expected users*]),
    [Student], [Files complaints, tracks them, receives notifications, gives feedback. Uses a phone more often than a computer.], [All enrolled students],
    [Admin (Grievance Cell)], [Members of the grievance cell. Receive and resolve every complaint: update status, add remarks and internal notes, reply to students. Also manage accounts, categories and deadlines; assign and reassign complaints; take over escalated complaints; view reports. There is no separate staff role (decided 2026-12-21): teachers and wardens are contacted by the grievance cell outside the system.], [2–10],
  ),
  caption: [User classes],
) <tab:users>

== Functional Requirements

Priorities follow the MoSCoW method: *Must* (needed for the system to work), *Should* (important, planned for this version) and *Could* (only if time allows).

#figure(
  table(
    columns: (auto, 1fr, auto),
    table.header([*ID*], [*Requirement*], [*Priority*]),
    table.cell(colspan: 3)[*Authentication and accounts*],
    [FR-1], [A student registers with name, college email, roll number, department and password. The account is active after email verification.], [Must],
    [FR-2], [Grievance cell (admin) accounts are created by an existing admin, not by self-registration.], [Must],
    [FR-3], [Users log in with email and password and are shown pages for their role only.], [Must],
    [FR-4], [Users reset a forgotten password through a link sent by email.], [Should],
    [FR-5], [Users update their profile and change their password.], [Should],
    table.cell(colspan: 3)[*Complaint submission (student)*],
    [FR-6], [A student submits a complaint with title, category, description and location (optional).], [Must],
    [FR-7], [A student attaches up to 3 files (JPG, PNG or PDF, 5 MB each) to a complaint.], [Should],
    [FR-8], [A student marks a complaint as anonymous; the grievance cell then never sees the student's identity.], [Must],
    [FR-9], [The system gives each complaint a unique ID and shows it to the student on submission.], [Must],
    [FR-10], [The system sets the complaint's priority from its category; the student can raise it to High with a reason.], [Should],
    table.cell(colspan: 3)[*Tracking and feedback (student)*],
    [FR-11], [A student sees a list of their complaints with ID, title, category, status and date, filterable by status.], [Must],
    [FR-12], [A student opens a complaint and sees its full status timeline with dates and the grievance cell's remarks.], [Must],
    [FR-13], [A student adds a comment or extra information to an open complaint.], [Should],
    [FR-14], [A student rates a resolved complaint from 1 to 5 stars with an optional comment.], [Must],
    [FR-15], [A student reopens a resolved complaint within 7 days if the issue is not fixed.], [Should],
    [FR-16], [A student withdraws a complaint that is not yet resolved.], [Could],
    table.cell(colspan: 3)[*Complaint handling (grievance cell)*],
    [FR-17], [A grievance cell member sees the open complaints assigned to them, sorted by deadline, with overdue ones highlighted.], [Must],
    [FR-18], [The grievance cell changes a complaint's status and must add a remark when resolving or rejecting it.], [Must],
    [FR-19], [The grievance cell adds internal notes that students cannot see.], [Could],
    [FR-20], [_Removed 2026-12-21._ (Staff forwarded a complaint to the admin; there is no staff role any more.)], [—],
    table.cell(colspan: 3)[*Administration*],
    [FR-21], [The system assigns a new complaint to the grievance cell member mapped to its category; without one, it waits for any admin to assign it.], [Must],
    [FR-22], [An admin assigns or reassigns any complaint to a grievance cell member.], [Must],
    [FR-23], [An admin adds, edits and deactivates admin accounts, deactivates student accounts, and edits categories and category-to-member mappings.], [Must],
    [FR-24], [An admin sets the resolution deadline (in days) for each priority level.], [Should],
    [FR-25], [An admin searches all complaints by ID, keyword, category, status, assignee and date range.], [Should],
    table.cell(colspan: 3)[*Notifications and escalation*],
    [FR-26], [The system notifies the student in the app and by email whenever the status of their complaint changes or a remark is added.], [Must],
    [FR-27], [The system notifies the assigned grievance cell member when a complaint is assigned or a student adds a comment.], [Must],
    [FR-28], [Once a day, the system marks complaints past their deadline as Escalated and notifies the admin and the student.], [Must],
    [FR-29], [The system sends the assigned grievance cell member a reminder one day before a complaint's deadline.], [Could],
    table.cell(colspan: 3)[*Dashboard and reports*],
    [FR-30], [The admin dashboard shows totals by status, complaints by category, average resolution time and average rating.], [Must],
    [FR-31], [The admin filters dashboard figures by date range and category.], [Should],
    [FR-32], [The admin exports the complaint list as CSV and a summary report as PDF.], [Should],
    [FR-33], [_Removed 2026-12-21._ (Staff saw their own counts; the admin dashboard of FR-30 covers this.)], [—],
    [FR-34], [The admin marks an open complaint as ragging or harassment when it was filed under another category. It moves to the Ragging/Harassment category, becomes High priority with a new deadline, goes to the grievance cell as a whole (unassigned, or to the member mapped to that category), and the student and the admins are told.], [Should],
  ),
  caption: [Functional requirements],
) <tab:fr>

== Business Rules

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*ID*], [*Rule*]),
    [BR-1], [Complaint IDs have the form `CV-YYYY-NNNNNN`, for example `CV-2027-000123`, numbered from 1 each year.],
    [BR-2], [Allowed status changes: Submitted → Under Review (on assignment); Under Review → In Progress or Rejected; In Progress → Resolved; any open status → Escalated (system only); Escalated → In Progress, Resolved or Rejected; Resolved → In Progress (reopened by the student within 7 days); Submitted, Under Review or In Progress → Withdrawn (by the student, FR-16).],
    [BR-3], [Default deadlines from submission: High priority 2 days, Medium 5 days, Low 7 days. The admin can change these values.],
    [BR-4], [Complaints in the Ragging/Harassment category are always High priority, are assigned directly to the admin and may always be anonymous. The admin cannot lower this category's priority or hide it.],
    [BR-5], [For an anonymous complaint, the system keeps the link to the student's account so the student can track it, but no grievance cell page, notification or report shows the student's name, email or roll number.],
    [BR-6], [Resolving or rejecting a complaint requires a remark of at least 20 characters.],
    [BR-7], [A complaint closes 7 days after being resolved, after which it cannot be reopened. Rejected complaints close at once.],
    [BR-8], [Every status change is recorded with the old status, new status, user, time and remark. Records are never edited or deleted.],
  ),
  caption: [Business rules],
) <tab:br>

#todo[Confirm BR-3 deadlines and BR-5 (whether the grievance cell may ever see an anonymous student's identity, for example in a misuse case) with the guide.]

== Non-Functional Requirements

#figure(
  table(
    columns: (auto, auto, 1fr),
    table.header([*ID*], [*Type*], [*Requirement*]),
    [NFR-1], [Usability], [A first-time student can submit a complaint in under 2 minutes without help. Target System Usability Scale score: 70 or above.],
    [NFR-2], [Usability], [All pages work on screens from 360 px (phone) to 1920 px wide.],
    [NFR-3], [Performance], [Pages load in under 3 seconds, and API responses take under 1 second, with 200 users online at once.],
    [NFR-4], [Security], [Passwords are hashed with bcrypt; all traffic uses HTTPS; sessions use signed tokens that expire after 24 hours.],
    [NFR-5], [Security], [Every API request is checked against the user's role; a user can never read another student's complaints.],
    [NFR-6], [Security], [Uploads are checked for file type and size and are stored outside the public web folder.],
    [NFR-7], [Privacy], [Anonymous complaints follow BR-5; personal data is used only for complaint handling.],
    [NFR-8], [Reliability], [No submitted complaint is ever lost; the database is backed up daily.],
    [NFR-9], [Availability], [The system is available 99% of the time during the academic term.],
    [NFR-10], [Maintainability], [Code is split into frontend, API and database layers, with tests for every API endpoint.],
    [NFR-11], [Scalability], [The design supports 5,000 students and 20,000 complaints a year without changes.],
    [NFR-12], [Accessibility], [Forms have labels, colours meet WCAG AA contrast, and every action works with a keyboard.],
  ),
  caption: [Non-functional requirements],
) <tab:nfr>

== Feasibility Study

=== Technical Feasibility

The system needs a web frontend, a REST API, a relational database, email delivery and a scheduled daily job. All of these are standard and well supported by free, open-source tools (@tab:stack). The team needs to learn React and Express, for which official documentation and tutorials are widely available. No special hardware is required. The project is technically feasible.

=== Economic Feasibility

#figure(
  table(
    columns: (1fr, 1fr, auto),
    table.header([*Item*], [*Option used*], [*Cost*]),
    [Development software], [VS Code, Node.js, MySQL, Git (open source)], [Free],
    [Development hardware], [Team members' own laptops], [Free],
    [Code hosting], [GitHub], [Free],
    [Application hosting (demo)], [Free tier of a cloud platform such as Render or Railway], [Free],
    [Database hosting (demo)], [Free tier of a managed MySQL service], [Free],
    [Email delivery], [Free tier of an email service or a college SMTP account], [Free],
    [Domain name], [Optional; the platform's free subdomain is enough for the demo], [Optional],
  ),
  caption: [Estimated development and demo costs],
) <tab:cost>

The project can be built and demonstrated at no cost. If the college adopts it, the only running costs are hosting and, optionally, a domain name, which the college's existing server may already cover. Against this, the system saves staff time spent following up verbal complaints. The project is economically feasible.

=== Operational Feasibility

Students already use phones and web portals daily, so filing a complaint online needs no training. Grievance cell members need a short demonstration of the complaint queue and status updates. The system replaces an untracked process rather than adding work, and gives the administration data it does not have today.

Comparable systems were accepted by their users: an Android complaint app scored 72 on the System Usability Scale [2], and 67.4% of IGNOU learners found the online grievance portal effective [8]. Acceptance at VIT Pune will be measured during user acceptance testing (Section 6.5).

=== Schedule Feasibility

The work is divided into eight phases over 17 weeks, from 2026-12-07 to 2027-04-04, with two weeks of testing and two weeks for the report. Advanced features (escalation, dashboard) are scheduled after the core complaint flow, so a working system is ready by Milestone M5 even if later phases slip. The schedule is feasible.

== Technology Selection

Three common stacks were compared for this project.

#figure(
  table(
    columns: (auto, 1fr, 1fr, 1fr),
    table.header([*Criterion*], [*React + Node.js/Express + MySQL*], [*PHP Laravel + MySQL*], [*Python Django + PostgreSQL*]),
    [Languages to learn], [JavaScript only, for both frontend and backend], [PHP and JavaScript], [Python and JavaScript],
    [Interactive UI (live status, notifications)], [Strong: React components], [Moderate: server pages, needs extra JavaScript], [Moderate: server pages, needs extra JavaScript],
    [Built-in admin and auth], [Built by the team], [Strong], [Strong (Django admin)],
    [Free hosting], [Widely available], [Widely available], [Widely available],
    [Used in reviewed papers], [JavaScript platform [4]], [PHP portals [5], [6]], [None of the reviewed papers],
    [Learning value for placements], [High], [Medium], [High],
  ),
  caption: [Comparison of candidate technology stacks],
) <tab:stackcompare>

*Decision:* React with Node.js/Express and MySQL. It uses a single language across the whole system, suits the interactive status timeline and notifications, and is widely used in industry. Its weakness, having no built-in admin panel, is acceptable because CampusVoice needs a custom admin dashboard anyway. MySQL was chosen over a document database because complaints, users, categories and status history are strongly related records.

== Hardware and Software Requirements

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Item*], [*Requirement*]),
    table.cell(colspan: 2)[*Software*],
    [Frontend], [React 19 with Vite, Tailwind CSS, React Router; charts built in HTML and CSS],
    [Backend], [Node.js 22 LTS or later, Express, JSON Web Tokens, bcrypt, Multer (uploads), Nodemailer, node-cron (daily escalation job), PDFKit (PDF reports)],
    [Database], [MySQL 8.4 LTS with Prisma ORM],
    [Testing], [Jest and Supertest (API), Playwright (user interface)],
    [Tools], [VS Code, Git and GitHub, Postman, draw.io (diagrams)],
    [Client], [Any current browser: Chrome, Edge, Firefox or Safari],
    table.cell(colspan: 2)[*Hardware*],
    [Development machine], [Processor of Intel Core i3 / AMD Ryzen 3 class or better, 8 GB RAM, 10 GB free disk],
    [Server (deployment)], [1 vCPU, 1 GB RAM, 10 GB storage (cloud instance)],
    [Client device], [Any smartphone or computer with a browser and internet access],
  ),
  caption: [Software and hardware requirements],
) <tab:stack>

== Assumptions and Constraints

- Every student has a college email address that can be used for verification.
- The college provides the list of complaint categories and the grievance cell member responsible for each.
- The first version supports English only.
- The system is a web application; a native mobile app is future scope.
- The project must be completed by 2027-04-04, the planned submission date.
