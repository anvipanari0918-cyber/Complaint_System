#import "../template.typ": todo

#heading(numbering: none)[Appendix A: User Manual]
This manual explains how each kind of user works with CampusVoice. The screens it refers to are shown in Chapter 5.

*For students*

+ *Create an account.* On the home page (@fig:screen-landing) choose *Student portal*, then *Create a student account*, fill in your name, college email, roll number, department and a password, and choose *Create account*. Open the confirmation email and click its link; you can log in only after confirming.
+ *Raise a complaint.* Log in with *Student Login* (choose *Log in* on the home page, then *Student Login*), then choose *Raise a complaint* (@fig:screen-new). Pick a category, write a short title and a description, add the location if it helps, and attach up to three files (JPG, PNG or PDF). Tick *Raise anonymously* if you do not want staff to see your name. Choose *Submit complaint*. The page shows your tracking ID, for example `CV-2026-000123`; keep it.
+ *Follow your complaint.* Your overview (@fig:screen-student) lists your complaints with their status. Open one to see its progress bar and timeline (@fig:screen-detail-student). You also get a notification (bell icon) and an email at every status change.
+ *Reply, withdraw or reopen.* On the complaint page you can send a message to the staff member, choose *Withdraw complaint* if it is no longer needed, or choose *Reopen complaint* within 7 days of resolution if the problem is not fixed.
+ *Rate the resolution.* When a complaint is resolved, the page asks "How did we do?" (@fig:screen-feedback). Pick a rating from *Very poor* to *Excellent*, add a comment if you like, and choose *Submit rating*.

*For staff*

+ *Log in* with *Staff Login*: choose *Log in* on the home page, then *Staff Login* (or open `/staff`), with the account the grievance cell created for you. Your queue (@fig:screen-staff) shows the open complaints assigned to you, with overdue and due-today complaints in a "Needs attention today" card, and your figures for the month.
+ *Work on a complaint.* Open it (@fig:screen-detail-staff), read the description and attachments, and choose *Update status*. Moving it to *Resolved* or *Rejected* needs a remark that explains the outcome to the student.
+ *Talk to the student or add a note.* Use *Reply or note*: a reply is shown to the student, an internal note only to staff and the grievance cell.
+ *Forward* a complaint that belongs to someone else, or *Change priority* if it is more or less urgent than it looks. You get a reminder the day before a deadline; a complaint not resolved by its deadline is escalated to the grievance cell.

*For the grievance cell (admin)*

+ *Log in* with *Admin Login*: choose *Log in* on the home page, then *Admin Login* (@fig:screen-login), or open `/admin`. Student and staff accounts cannot log in there.
+ *Watch the overview* (@fig:screen-admin): open complaints, those past their deadline, escalated complaints and complaints waiting to be assigned. Open any of them to *Assign* or *Reassign* it, or to take it back into work.
+ *Manage people and categories* (@fig:screen-categories): choose *Add staff account* to create staff logins, change roles, deactivate accounts that are no longer needed, and set each category's default priority and responsible person.
+ *Set deadlines* (@fig:screen-deadlines): the number of days allowed for High, Medium and Low priority complaints.
+ *Read and download reports* (@fig:screen-reports): choose a period and category to see complaints by category, status, month and rating, then choose *Download CSV* or *Download PDF*. Anonymous students are never named in reports.

*For everyone:* use *Forgot your password?* on the login page to get a reset link by email, and *Change password* on your profile page. Changing the password signs you out on every other device.

#heading(numbering: none)[Appendix B: Source Code Repository]
The complete project is kept in a Git repository on GitHub: `https://github.com/anvipanari0918-cyber/Complaint_System` (public).

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Folder or file*], [*Contents*]),
    [`docs/`], [This report, the synopsis and the SRS (Typst), figures, screenshots and the raw performance results (`docs/test-results/`)],
    [`design/`], [Database schema (`schema.prisma`) and API design (`api.md`)],
    [`src/backend/`], [REST API: Node.js, Express and Prisma; database migrations, setup script and test fixtures, Jest tests, load test],
    [`src/frontend/`], [Web app: React, Vite and Tailwind CSS; Playwright browser tests, page timing and smoke test scripts],
    [`uat/`], [User acceptance testing plan, questionnaire, observation sheet and scoring script (§6.5)],
    [`literature-review/`], [The literature review of Chapter 2],
    [`Dockerfile`, `docker-compose.yml`, `DEPLOY.md`], [Building and running the system on a server (§6.8)],
    [`PROJECT_PLAN.md`, `TODO.md`], [Plan, timeline, decision log and task list],
  ),
  caption: [Repository layout],
) <tab:repo>
