# CampusVoice: Viva Preparation

Answers point to the report sections where the full detail is. Practise saying each answer in two or three sentences.

## Live demo plan (about 5 minutes)

Run the app locally (`src/backend`: `npm run dev`; `src/frontend`: `npm run dev`) or the Docker build (`DEPLOY.md`). Before the viva, create the accounts you will use: the admin with `npm run setup`, a hostel warden from the admin's People page (assigned to the Hostel category), and a student from the Register page. If the live demo fails, play `docs/demo/campusvoice-demo.mp4` (59 s, same steps).

1. Landing page: the three commitments (confidential, accountable, transparent).
2. Student: raise a Hostel complaint, show the tracking ID and the complaint page.
3. Warden: find it in the queue, move it to In progress, then try Resolved with a short remark (refused: 20 characters minimum, BR-6), then resolve it properly.
4. Student: open the notification, see the remark in the timeline, rate it 5.
5. Admin: overview (escalated and unassigned complaints), Reports page, download the PDF.
6. Optional: raise an anonymous complaint and show that the warden sees "Anonymous student".

## The project in general

**What problem does it solve?**
Complaints are made verbally, so they are not recorded, students cannot see progress, and nobody is accountable. CampusVoice records every complaint with an ID, an owner and a deadline, and shows its history to the student (Ch 1).

**Who are the users?**
Students (raise and track) and the grievance cell as admin (resolves every complaint, plus assignment among its members, escalations, settings and reports). A separate staff role for wardens and coordinators existed until 2026-12-21 and was removed at the team's request: the grievance cell contacts them outside the system, so every complaint has one accountable owner inside it.

**How did you gather requirements without a survey?**
From the literature review (21 papers, 2019–2025) and the AICTE 2019 and UGC 2023 grievance regulations, which we checked against the Gazette of India copies (§3.1, `docs/sources/`). They are validated by the guide's review and by user acceptance testing (§6.5). We chose not to invent survey data.

**What do the regulations require?**
An online grievance portal, referral of a grievance to the Students' Grievance Redressal Committee within 15 days, the committee reporting within 15 (working) days, and appeal to an ombudsperson within 15 days, decided within 30 (§3.1.2).

**What is new compared with existing systems?**
No college system in the review combines status alerts, deadline-based escalation, anonymity and a resolution rating; CampusVoice does all four (Table "CampusVoice compared with complaint systems", Ch 7).

## Design

**Why React, Node.js/Express and MySQL?**
One language (JavaScript) across the whole stack, a large ecosystem, and a relational database because complaints, users, categories and history are strongly related and need transactions (§3.9).

**Explain the architecture.**
Three tiers: a React single-page app in the browser, a REST API in Express, and MySQL through Prisma. Scheduled jobs run inside the API process (§4.1).

**How many tables, and which are the main ones?**
Eleven. `users`, `categories`, `complaints`, `status_history` (insert-only), `attachments`, `comments`, `notifications`, `feedback`, `sla_rules`, plus tokens and the complaint counter (§4.5, ER diagram).

**What are the complaint statuses?**
Submitted, Under Review, In Progress, Resolved, Rejected, Escalated, Withdrawn. The allowed moves are in one table in `services/workflow.js` (BR-2, §4.6).

**How is the complaint ID generated, and why not use the database ID?**
`CV-YYYY-NNNNNN`, numbered from 1 each year (BR-1). A readable ID is easy to quote, and it does not reveal the database row. A per-year counter is updated atomically, which fixed a duplicate-code bug found under load (§6.2).

## Features and rules

**How does escalation work?**
Each complaint gets a deadline by priority: High 2 days, Medium 5, Low 7 (BR-3). A daily job at 06:00 escalates open complaints past their deadline to the grievance cell and notifies them. The update is conditional, so running the job twice escalates nothing twice.

**How is anonymity protected if the complaint is linked to the student?**
The link is kept so the student can track it, but every response passes through `services/serialize.js`, which removes the name, email and roll number for the grievance cell, and the same rule applies to notifications, emails, CSV and PDF (BR-5). Tests check each of these.

**Why does the API answer 404 instead of 403 for someone else's complaint?**
So nobody can tell that a complaint with that code exists (NFR-5).

**How are notifications sent?**
Every event creates an in-app notification. An email job sends each one once a minute from an outbox, so a slow mail server never slows down the request, and failed emails are retried.

**What happens with Ragging/Harassment complaints?**
Always High priority, assigned directly to the grievance cell, and can always be anonymous (BR-4).

**Can a student reopen a complaint?**
Yes, within 7 days of resolution. After 7 days it closes automatically (BR-7).

## Security

**How are passwords stored?**
Hashed with bcrypt; never stored or logged in plain text (NFR-4).

**How does login work?**
A signed JWT that expires after 24 hours, carrying the user's role and a token version. Changing or resetting the password raises the version, which signs out every other session (§5.2, TC-10).

**How do you stop password guessing?**
Failed logins are limited per account and address (10 in 15 minutes) and per address (100). Counting only per address would have locked out a whole campus network that shares one address, which we found and fixed (§6.2, TC-11).

**How are uploads made safe?**
At most 3 files of 5 MB each, only JPG, PNG or PDF, checked by the file's first bytes, not just its name; stored outside the public folder and downloaded only through the same access check as the complaint (NFR-6, TC-9).

**Where is the sign-in token stored, and is that a risk?**
In browser storage. An HTTP-only cookie would protect it from injected scripts; it is listed as future work. The strict Content Security Policy reduces the risk meanwhile.

## Testing and results

**How did you test it?**
121 backend API tests (Jest and Supertest, separate test database), 44 browser tests (Playwright, including accessibility checks with axe-core on 17 pages and phone layouts), 12 test cases, load tests, a dependency audit and a deployment test (Ch 6).

**What bugs did testing find?**
Five: duplicate complaint codes under load, a category edit that reset the harassment priority rule, sessions surviving a password change, the campus-wide login lockout, and an unclear error message (§6.2).

**How fast is it?**
With 200 users at 100 requests per second: median 55 ms reading, 247 ms submitting, slowest 803 ms, no errors. Pages load in 1.2–2.0 s on a slow 4G connection (§6.6). The reports page was 607 ms before an optimisation and 63 ms after.

**Is it accessible?**
Every page passes axe-core's WCAG 2.1 A and AA checks with no serious problems; everything works with the keyboard; status badges have a word and a mark, not colour alone.

**Has it been tested by real users?**
Not yet at the time of writing. The plan, questionnaire (System Usability Scale) and scoring script are ready in `uat/` (§6.5). Say honestly what has and has not been done.

## Limitations and future scope

- Students choose the category; automatic routing with SVM or BERT classifiers is future work [14, 21].
- No mobile app; push notifications would need one [2].
- Ombudsperson appeals happen outside the system.
- Severity detection to set priority automatically [10]; Marathi and Hindi forms.

## Questions to expect about your own part

Each team member should be ready to explain the part they know best, line by line: the workflow table, the serializer, the escalation job, the login limiter, the complaint form, the reports page. Open the file in the editor during the viva if asked.
