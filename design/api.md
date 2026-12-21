# CampusVoice: REST API design (Phase 3, report §4.8)

Base URL: `/api/v1` · JSON in and out · Auth: `Authorization: Bearer <JWT>` (24 h, NFR-4)
Roles: **S** = student, **A** = admin (grievance cell). "own" = only the caller's records (NFR-5).
There is no staff role (removed 2026-12-21): the grievance cell receives and resolves every complaint. Old staff
accounts cannot log in (403 on login, 401 on any request). The forward endpoint (FR-20) and `/stats/me` (FR-33) were removed.
Complaints are addressed by their public code (`CV-2027-000123`), never by database id.

## Health

| Method | Path | Roles | Purpose | Req. |
| --- | --- | --- | --- | --- |
| GET | `/health` | public | Returns `{status: "ok"}` for deployment checks | — |

## Authentication and profile

| Method | Path | Roles | Purpose | Req. |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | public | Student sign-up; with `REQUIRE_EMAIL_VERIFICATION` on, sends a confirmation link (valid 48 h) and returns no token | FR-1 |
| POST | `/auth/verify-email` | public | Confirm email with token; returns JWT and user | FR-1 |
| POST | `/auth/resend-verification` | public | Send a new confirmation link; always 202 with the same message | FR-1 |
| POST | `/auth/login` | public | Returns JWT and user profile; 403 `EMAIL_NOT_VERIFIED` before confirmation | FR-3 |
| POST | `/auth/forgot-password` | public | Email a reset link (valid 60 min); always 202 with the same message | FR-4 |
| POST | `/auth/reset-password` | public | Set new password with token (one use; also confirms the email) | FR-4 |
| GET | `/me` | S A | Current profile | FR-5 |
| PATCH | `/me` | S A | Update name, phone, department | FR-5 |
| PATCH | `/me/password` | S A | Change password; returns a new token and signs out other sessions | FR-5, NFR-4 |

## Complaints

| Method | Path | Roles | Purpose | Req. |
| --- | --- | --- | --- | --- |
| POST | `/complaints` | S | Create (multipart: fields + up to 3 files) → returns code | FR-6–FR-10, BR-1 |
| GET | `/complaints` | S (own), A (all) | List; filters `status, category, priority, from, to, q, assignedTo` (`assignedTo=<own id>` is a member's queue); paginated | FR-11, FR-17, FR-25 |
| GET | `/complaints/:code` | S (own), A | Detail with timeline; student identity hidden for A if anonymous | FR-12, BR-5 |
| PATCH | `/complaints/:code/status` | A | `{status, remark}`; validates BR-2, BR-6; logs history; notifies | FR-18, FR-26 |
| PATCH | `/complaints/:code/assign` | A | `{staffId}`: assign or reassign to a grievance cell member (active admin) | FR-22 |
| PATCH | `/complaints/:code/priority` | S (own, raise to HIGH with reason), A | Change priority; recomputes due date | FR-10 |
| POST | `/complaints/:code/mark-sensitive` | A | Mark as ragging/harassment with a note: sensitive category, High priority, new deadline, to the grievance cell | FR-34, BR-4 |
| POST | `/complaints/:code/reopen` | S (own) | Within 7 days of resolution | FR-15, BR-7 |
| POST | `/complaints/:code/withdraw` | S (own) | Only while not resolved | FR-16 |
| GET | `/complaints/:code/comments` | S (own), A | Students never receive internal notes | FR-13, FR-19 |
| POST | `/complaints/:code/comments` | S (own), A | `{body, isInternal}` (isInternal for A only) | FR-13, FR-19 |
| POST | `/complaints/:code/feedback` | S (own) | `{rating 1–5, comment}`; after Resolved; may be changed until the complaint is closed (BR-7) | FR-14 |
| GET | `/attachments/:id` | owner, A | Download through the API (files not public) | FR-7, NFR-6 |

## Notifications

| Method | Path | Roles | Purpose | Req. |
| --- | --- | --- | --- | --- |
| GET | `/notifications` | S A | Own notifications, newest first; `?unread=true` | FR-26, FR-27 |
| PATCH | `/notifications/:id/read` | S A | Mark one read | FR-26 |
| PATCH | `/notifications/read-all` | S A | Mark all read | FR-26 |

## Administration and reports

| Method | Path | Roles | Purpose | Req. |
| --- | --- | --- | --- | --- |
| GET / POST | `/users` | A | List (filter by role) / create a grievance cell (admin) account | FR-2, FR-23 |
| PATCH | `/users/:id` | A | Edit, deactivate, change role | FR-23 |
| GET / POST | `/categories` | A (GET: all roles) | List / create categories | FR-23 |
| PATCH | `/categories/:id` | A | Edit, set default priority, map to a grievance cell member (`staffId`), deactivate | FR-21, FR-23 |
| GET / PUT | `/sla-rules` | A | Read / set resolution days per priority: `{HIGH, MEDIUM, LOW}`, whole days 1–60, HIGH ≤ MEDIUM ≤ LOW; applies to new complaints | FR-24, BR-3 |
| GET | `/reports/summary` | A | Totals by status and category, avg. resolution time, avg. rating; `from, to, category` | FR-30, FR-31 |
| GET | `/reports/export.csv` | A | Complaint list as CSV (UTF-8 with BOM; anonymous students hidden; formula cells neutralised); same filters | FR-32, BR-5 |
| GET | `/reports/export.pdf` | A | Summary report as PDF; same filters | FR-32 |

## Scheduled jobs (no endpoint)

| Job | When | What | Req. |
| --- | --- | --- | --- |
| Escalation | Daily 06:00 and at start-up | Under Review / In Progress complaints with `dueAt < now` → ESCALATED, history row (system), notify student, assignee and admins | FR-28, BR-3 |
| Deadline reminder | Daily 09:00 | Notify assignee of complaints due within 24 h (once per 24 h) | FR-29 |
| Auto-close | Daily 06:15 and at start-up | Set `closedAt` on complaints resolved more than 7 days ago | BR-7 |
| Emails | Every minute | Email each notification not yet emailed (under 24 h old, active recipient); retry on failure | FR-26, FR-27 |

Times are in `JOB_TIMEZONE` (default Asia/Kolkata). Every job is idempotent. Run one by hand: `node scripts/run-job.js <escalation|auto-close|reminders|emails>`.
An admin moving an ESCALATED complaint back to IN_PROGRESS gives it a new `dueAt` from its priority.

## Error format

```json
{ "error": { "code": "INVALID_TRANSITION", "message": "Cannot move from RESOLVED to REJECTED" } }
```

Status codes: 400 validation, 401 not logged in, 403 wrong role or not owner, 404 not found
(also used for other students' complaints, so their existence is not revealed), 409 invalid
status transition (also `NOT_RESOLVED`, `RATING_FINAL` for feedback), 400 `INVALID_TOKEN` for a used or expired email link, 413 file too large, 422 business-rule violation, 429 too many login attempts.
