// CampusVoice: project synopsis (Phase 1, for guide approval, Milestone M1).
// Compile: typst compile docs/synopsis.typ
#import "project-info.typ": project

#set document(title: project.title + " – Project Synopsis")
#set page(paper: "a4", margin: (left: 1.25in, right: 1in, top: 1in, bottom: 1in), numbering: "1")
#set text(font: ("Times New Roman", "Liberation Serif", "TeX Gyre Termes"), size: 12pt, lang: "en")
#set par(justify: true, leading: 0.8em, spacing: 1.1em)
#set heading(numbering: "1.1")
#show heading: set block(above: 1.4em, below: 0.8em)
#show heading.where(level: 1): set text(size: 13pt)
#set table(inset: 6pt, stroke: 0.5pt, align: left + top)
#show table: set text(size: 10.5pt)
#show table: set par(justify: false)
#show figure.where(kind: table): set figure.caption(position: top)

// ---------------- Header ----------------
#align(center)[
  #text(size: 15pt, weight: "bold")[PROJECT SYNOPSIS] \
  #v(0.3em)
  #text(size: 17pt, weight: "bold", upper(project.title)) \
  #text(size: 12.5pt, style: "italic", project.subtitle)
  #v(0.6em)
  #project.degree in #project.branch \
  #project.department, #project.college \
  Academic year #project.year
]

#v(0.6em)
#table(
  columns: (auto, 1fr),
  stroke: 0.5pt,
  [*Project domain*], [Web Development / Education Technology (grievance and workflow management)],
  [*Submitted by*], [#project.students.map(s => s.name + " (" + s.roll + ")").join(", ")],
  [*Project guide*], [#project.guide, #project.guide-designation],
  [*Date*], [2026-12-13],
)

= Introduction

Colleges receive complaints from students about teaching, examinations, hostels, the library, the canteen, transport, infrastructure and, in serious cases, ragging or harassment. In most colleges these complaints are still made verbally. CampusVoice is a web application that lets students file complaints online, follow their progress and hear back from the administration, while giving the college a record of every complaint and how it was handled.

= Problem Statement

Students currently have to inform teachers or college staff verbally about their complaints. This makes it difficult to record complaints, track them and confirm that they were resolved. Complaints have no owner or deadline, students cannot see what is being done, and students hesitate to report sensitive issues because they are identified. The administration has no data on the number, type or resolution time of complaints.

= Objectives

+ Let students register complaints online by category, with optional attachments and an option to stay anonymous.
+ Give every complaint a unique ID and a visible status history.
+ Notify students by email and in the app whenever their complaint's status changes.
+ Route each complaint to the responsible member of the grievance cell and escalate it automatically if it is not resolved in time.
+ Collect student feedback on how each complaint was resolved.
+ Give the administration a dashboard and reports on complaint volume, categories and resolution time.

= Literature Survey

A review of 21 papers published between 2019 and 2025 found five groups of work:

- *Web complaint portals for colleges* [2]–[7], [11], [12], [15], [18], [20]: mostly PHP or JavaScript with MySQL or MongoDB. They provide a complaint form, an admin panel and status tracking, and handle complaints faster than manual methods [5].
- *Mobile apps* [2], [19]: an Android complaint app scored 72 on the System Usability Scale [2].
- *Automatic classification* [1], [3], [10], [14], [21]: SVM and BERT models route complaints to the right department with high accuracy.
- *Security and anonymity* [13], [17]: blockchain systems protect complainants' identities but are heavy for a single college.
- *Satisfaction studies* [8], [9], [16]: only 44.9% of IGNOU users said grievances were solved in reasonable time [8], and fair handling drives student satisfaction [16].

*Research gap:* no college system reviewed combines live status notifications, automatic escalation, anonymous complaints and post-resolution feedback. CampusVoice combines all four.

= Proposed System

A student logs in and submits a complaint, which receives a unique ID such as `CV-2027-000123`. The complaint is assigned by category to the grievance cell member responsible for it. Each complaint moves through these statuses, and the student is notified at every change:

#align(center)[
  #box(stroke: 0.5pt, inset: 5pt)[Submitted] → #box(stroke: 0.5pt, inset: 5pt)[Under Review] → #box(stroke: 0.5pt, inset: 5pt)[In Progress] → #box(stroke: 0.5pt, inset: 5pt)[Resolved / Rejected]
]

A complaint not resolved within the set number of days is marked _Escalated_ and sent to a higher authority. After resolution, the student rates how it was handled.

== Modules

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Module*], [*Main features*]),
    [Authentication], [Register, login, roles (student and admin, i.e. the grievance cell), password reset],
    [Student], [Submit complaint, attach files, anonymous option, track status, view history, give feedback],
    [Admin (grievance cell)], [View own queue, update status, add remarks and internal notes, assign complaints, manage accounts and categories, set escalation rules],
    [Notifications], [Email and in-app alert on every status change],
    [Escalation], [Daily job that escalates overdue complaints],
    [Dashboard & reports], [Complaints by category and status, average resolution time, CSV/PDF export],
  ),
  caption: [System modules],
)

= Methodology

The project follows an iterative model. Requirements are drawn from the literature review, the AICTE and UGC regulations on student grievances [22], [23] and the existing verbal process. The design is reviewed with the guide, and the system is then built and tested in short cycles. Documentation is updated at the end of every phase.

= Tools and Technologies (proposed)

#table(
  columns: (auto, 1fr),
  [*Frontend*], [React (Vite), Tailwind CSS],
  [*Backend*], [Node.js, Express (REST API), JSON Web Token authentication],
  [*Database*], [MySQL with Prisma ORM],
  [*Notifications*], [Nodemailer (email), in-app notifications],
  [*Testing*], [Jest, Supertest, Playwright],
  [*Tools*], [VS Code, Git, GitHub, Postman],
  [*Hardware*], [Any computer with a modern browser; cloud server with 1 vCPU and 1 GB RAM for deployment],
)

= Timeline

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    table.header([*Phase*], [*Activity*], [*Start*], [*End*]),
    [1], [Ideation, literature review and synopsis], [2026-12-07], [2026-12-13],
    [2], [Requirements and analysis], [2026-12-14], [2026-12-27],
    [3], [System design], [2026-12-28], [2027-01-10],
    [4], [Setup and backend core], [2027-01-11], [2027-01-31],
    [5], [Frontend and user modules], [2027-02-01], [2027-02-21],
    [6], [Advanced features], [2027-02-22], [2027-03-07],
    [7], [Testing and deployment], [2027-03-08], [2027-03-21],
    [8], [Report and presentation], [2027-03-22], [2027-04-04],
  ),
  caption: [Project timeline],
)

= Expected Outcomes

- A working web application in which students file and track complaints and the grievance cell resolves them.
- A written record of every complaint, with its status history and resolution time.
- Fewer unresolved complaints, through deadlines and automatic escalation.
- Safer reporting of sensitive issues through anonymous complaints.
- Data for the administration on complaint trends by category.

= Future Scope

Automatic complaint classification with machine learning [14], [21], a native mobile app [2], and integration with university-level grievance portals.

= References

#set par(justify: false)
#set text(size: 10.5pt)
#set enum(numbering: "[1]", body-indent: 0.8em)
#include "chapters/references-list.typ"

#v(2.5em)
#set text(size: 12pt)
#grid(
  columns: (1fr, 1fr),
  align(left)[Signature of students],
  align(right)[Signature of guide \ #project.guide],
)
