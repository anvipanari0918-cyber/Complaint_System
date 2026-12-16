# CampusVoice: User Acceptance Testing (UAT) plan

Phase 7, report §6.5. This replaces the requirements survey that the team decided not to run (2026-12-11):
real students and staff try the finished system, and their results check the requirements (report §3.1.4).

**Only real results go in the report.** Do not fill in, estimate or "round up" any answer, time or score.
If fewer people take part than planned, report the number who did.

## 1. Who takes part

| Role | How many | Who |
| --- | --- | --- |
| Student | 6 to 10 | Students from at least two years and two departments. Not on the project team |
| Staff | 2 or 3 | Teachers or office staff who handle student problems (hostel, library, exams) |
| Admin | 1 | Someone who could run a grievance cell, e.g. a faculty member or the guide |

Ask each person for consent before starting (the short script is in section 6). Record people by code only
(S1, S2 … T1, T2 … A1), never by name, in all sheets and in the report.

## 2. Before the session

1. Use a separate testing deployment, never the site with real complaints (see `DEPLOY.md`).
   Run `npm run setup` there for the admin, and create the staff accounts the tasks need from the admin's People page.
2. Students register their own account during the session (task S1), so use a site where
   `REQUIRE_EMAIL_VERIFICATION=false`, or one with a working mail server.
3. Have ready: a phone and a laptop, a timer, a printed copy of the tasks for each person, the
   observation sheet (`observation-sheet.md`) and the questionnaire (`questionnaire.md`, or the same
   questions in a Google Form).
4. One team member runs the session (reads the tasks, does not help); another observes and fills in the sheet.

## 3. Tasks

Read each task aloud and hand over the device. Do not explain the screens. If the person is stuck for more
than 2 minutes, mark the task "failed", help them, and move on. Start the timer when you finish reading.

### Students (on their own phone if possible)

| ID | Task | Done when | Requirement |
| --- | --- | --- | --- |
| S1 | Create an account with your college email | Dashboard is shown | FR-1 |
| S2 | The projector in your classroom has not worked for a week. Report it, with a photo (any photo) | Tracking ID is shown | FR-6, FR-7, FR-9, **NFR-1: under 2 minutes** |
| S3 | Find out what is happening to the complaint you just made | Complaint page with its status is open | FR-11, FR-12 |
| S4 | Report a sensitive problem without your name being shown to staff | Complaint filed with "anonymous" ticked | FR-8, BR-5 |
| S5 | You have a notification. Open it | Notification panel opened and read | FR-26 |
| S6 | (After staff resolve S2) Rate how your complaint was handled | Rating saved | FR-14 |

### Staff (on a laptop)

| ID | Task | Done when | Requirement |
| --- | --- | --- | --- |
| T1 | Find the complaints that are waiting for you | Queue is shown | FR-17 |
| T2 | Start work on the projector complaint and tell the student | Status "In progress" with a remark | FR-18, FR-26 |
| T3 | The projector is fixed. Close the complaint for the student | Status "Resolved" with a remark | FR-18, BR-6 |
| T4 | Open the anonymous complaint. Can you see who sent it? | Person says no; the name is not on screen | BR-5 |

### Admin (on a laptop)

| ID | Task | Done when | Requirement |
| --- | --- | --- | --- |
| A1 | A complaint is waiting for someone to handle it. Give it to the right person | Complaint assigned | FR-22 |
| A2 | How many complaints were resolved this month, and how long did they take on average? | Person reads both numbers | FR-30 |
| A3 | Download a report you could send to the principal | PDF downloaded | FR-32 |
| A4 | Give urgent complaints 3 days instead of 2 | Deadline saved | FR-24 |

## 4. After the tasks

1. The person fills in the questionnaire (`questionnaire.md`): 10 System Usability Scale statements
   and 3 open questions. Do not help with the answers.
2. Ask the three open questions aloud as well and note anything said in the observation sheet.

## 5. Results

1. Put all answers in one CSV file with the columns listed in `questionnaire.md` (a Google Form export
   can be renamed to match).
2. Score it:

   ```bash
   node uat/score.js uat/results.csv
   ```

   It prints the System Usability Scale score of each person and the average, task success rates,
   the median and slowest time for S2 (NFR-1), and lists every comment.
3. Send the output and the observation sheets to Claude (or write them yourselves) for report §6.5:
   number of people by role, task success, S2 times, SUS score against the target of 70 (NFR-1),
   main problems seen, and what was changed because of them.
4. Any requirement that people found wrong or missing goes into Chapter 3 first (§3.1.4), with a new row
   in the SRS version table, then into `TODO.md`.

## 6. Consent script (read aloud)

> We are testing a student complaint website for our final-year project. We are testing the website,
> not you: if something is hard, that is the website's fault. It takes about 15 minutes. We will write down
> what you do and how long it takes, and ask you to fill in a short form. We will not record your name;
> you will only be called S1, T1 and so on. You can stop at any time. Is that all right?
