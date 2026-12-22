# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students** of a college (primary). They raise complaints about academics, hostel, infrastructure, library,
  canteen, transport, ragging or harassment, examinations, fees and other matters, then follow each complaint
  to its outcome. Mostly on phones, often low-end Android phones on mobile data.
- **The grievance cell** (the only other role, called "admin" in the system). A small group of college staff
  (2 to 10 people) who receive, assign among themselves, update and resolve every complaint, watch escalations and
  deadlines, manage categories, deadlines and their own accounts, and download reports. Mostly on office
  desktop PCs, for long sessions. There is no separate staff/faculty role (removed 2026-12-21).

## Product Purpose

CampusVoice replaces verbal complaints to teachers and office staff with a written, tracked online process.
Every complaint gets a tracking ID (`CV-YYYY-NNNNNN`), a named owner in the grievance cell, a deadline by
priority and a visible status history; overdue complaints are escalated automatically, and the student rates
the outcome. Success: students trust that a complaint is recorded and acted on; the grievance cell sees what is
open, overdue and unassigned at a glance and can report on it.

## Positioning

An independent, unbranded college grievance portal (decided 2026-12-11): it serves as the online grievance portal
the AICTE 2019 and UGC 2023 regulations require, with the grievance cell playing the regulations' grievance
redressal committee. It should feel like an official college office portal: plain, formal and
information-first (decided 2026-12-22), not like a marketing site or a startup product.

## Operating Context

- Students: register with a college email, raise a complaint in about two minutes, get notified (in the app and
  by email) at every status change, reopen within 7 days or rate the resolution.
- Grievance cell: works from a queue sorted by deadline, writes remarks (20+ characters to resolve or reject),
  internal notes and replies, assigns and reassigns, moves misfiled ragging complaints to the sensitive category,
  exports CSV and PDF reports for the principal.
- A college project: screens appear in the project report (`docs/report.pdf`, Chapter 5) and are shown at a viva.

## Capabilities and Constraints

- Statuses: Submitted, Under review, In progress, Resolved, Rejected, Escalated, Withdrawn, Closed.
- Priorities High / Medium / Low with deadlines 2 / 5 / 7 days (configurable).
- Anonymous complaints never show the student's identity to the grievance cell (BR-5).
- Ten categories; Ragging/Harassment is always High priority and goes to the grievance cell.
- Logins: `/login` offers Student Login and Admin Login; `/student`, `/admin`, `/register`.
- Frontend: React 19, React Router 7, Vite 8, Tailwind CSS 4 (`src/frontend`). Backend logic and API are fixed;
  UI work must not change them.
- Every page must pass axe-core with no serious problems and fit a 360 px phone without sideways scrolling.
- Requirements IDs (FR, BR, NFR) live in report Chapter 3.

## Brand Commitments

- Name: CampusVoice, with its own mark (`components/Brand.jsx`); no institute name or logo.
- The earlier "Ice Blue + Tangerine" look and serif headings may be replaced (team decision 2026-12-22);
  report §5.3.1 and CLAUDE.md's design rules must be updated to whatever replaces them.
- Voice: plain English, short sentences, polite and formal; no marketing slogans.
- Look (decided 2026-12-22, binding): a standard college complaint management system in the familiar style of a
  university ERP / student information system: a plain header and menu, dashboards made of tables and status
  columns, formal forms. Convention is the goal; craft is measured against good university ERP/SIS portals.
  No marketing hero, decorative illustrations, floating ornaments, glows, glass or showy motion.

## Evidence on Hand

- No real users, complaints, testimonials or statistics yet; user acceptance testing has not run.
  Never show invented figures, quotes or counts. Screens use the automated tests' fixtures, marked "[TEST]".

## Product Principles

1. A complaint once written is never lost: show the ID, owner, deadline and history plainly.
2. Students should never wonder what happens next.
3. Protect the vulnerable: anonymity and the ragging route must be obvious and trustworthy.
4. The grievance cell's screens favour speed and scanning over decoration.

## Accessibility & Inclusion

WCAG 2.1 AA (axe-core in the browser tests); keyboard use; reduced motion respected; works on small, slow phones.
