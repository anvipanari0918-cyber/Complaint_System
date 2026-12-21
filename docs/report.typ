// CampusVoice project report: main file.
// Compile: typst compile docs/report.typ   (Python package: python -c "import typst; typst.compile('docs/report.typ', output='docs/report.pdf')")
#import "template.typ": report, todo

// Project details (names, guide, college) live in project-info.typ
#import "project-info.typ": project

#show: report.with(..project)

// ---------------- Certificate ----------------
#heading(numbering: none)[Certificate]

This is to certify that the project report entitled *"#project.title: #project.subtitle"* is a bonafide record of the work carried out by #project.students.map(s => s.name).join(", ", last: " and ") in partial fulfilment of the requirements for the award of the degree of #project.degree in #project.branch at #project.college during the academic year #project.year.

#v(4em)
#grid(
  columns: (1fr, 1fr),
  align(left)[*#project.guide* \ Project Guide \ #project.guide-designation],
  align(right)[*Head of Department* \ #project.department],
)
#v(3em)
#align(center)[*External Examiner*]

// ---------------- Declaration ----------------
#heading(numbering: none)[Declaration]

We hereby declare that the project report entitled *"#project.title: #project.subtitle"* submitted to #project.college is a record of original work done by us under the guidance of #project.guide. This work has not been submitted elsewhere for the award of any other degree or diploma.

#v(4em)
#for s in project.students [
  #s.name (#s.roll) #h(1fr) Signature \
]
#v(1em)
Place: #project.city \
Date:

// ---------------- Acknowledgement ----------------
#heading(numbering: none)[Acknowledgement]

We are grateful to our project guide, #project.guide, #project.guide-designation, for guidance and encouragement at every stage of this project.

We thank the Head of the #project.department and the Principal of #project.college for providing the facilities and the opportunity to carry out this work, and all the faculty members and laboratory staff of the department for their help.

We also thank our classmates, and the students and staff who took part in testing CampusVoice, for their time and honest feedback. Finally, we thank our families for their constant support.

#todo[Check this draft once the names are filled in: add the Head of Department's and Principal's names if your college expects them, and remove the testing sentence if user acceptance testing does not take place.]

// ---------------- Abstract ----------------
#heading(numbering: none)[Abstract]

In most colleges, students report complaints about academics, hostels, infrastructure or harassment verbally to teachers or staff. Such complaints are not recorded, so they are hard to follow up, and students cannot see whether anything is being done. This project presents *CampusVoice*, a web-based complaint and grievance tracking system. Students submit complaints online by category, optionally with attachments or anonymously, and each complaint gets a unique ID. The college's grievance cell updates its status, and students are notified at every change. Complaints not resolved in time are escalated automatically, and students rate the resolution once a complaint is closed. An admin dashboard shows complaints by category, status and resolution time.

A review of 21 papers published between 2019 and 2025 found that existing college complaint systems rarely combine notifications, escalation, anonymity and feedback; CampusVoice is designed to fill that gap.

The system is built as a single-page web application with React, a REST API with Node.js and Express, and a MySQL database, and it is packaged with Docker for deployment. It meets the AICTE 2019 and UGC 2023 requirement of an online grievance portal. All 127 automated API tests and 46 browser tests pass, the pages meet WCAG 2.1 AA accessibility checks, and with 200 users at once the median response time was 55 ms for reading and 247 ms for submitting, with every page loading in under 3 seconds on a slow mobile connection.

#todo[After user acceptance testing: add the System Usability Scale score and one sentence on what students and the grievance cell said.]

*Keywords:* complaint management system, grievance redressal, student complaints, web application, status tracking, e-governance in education

// ---------------- Lists ----------------
#heading(numbering: none, outlined: false)[Table of Contents]
#outline(title: none, indent: auto, depth: 3)

#heading(numbering: none, outlined: false)[List of Figures]
#outline(title: none, target: figure.where(kind: image))

#heading(numbering: none, outlined: false)[List of Tables]
#outline(title: none, target: figure.where(kind: table))

#heading(numbering: none)[List of Abbreviations]
#table(
  columns: (auto, 1fr),
  stroke: none,
  [API], [Application Programming Interface],
  [CRUD], [Create, Read, Update, Delete],
  [DFD], [Data Flow Diagram],
  [ER], [Entity Relationship],
  [JWT], [JSON Web Token],
  [ML], [Machine Learning],
  [NLP], [Natural Language Processing],
  [ORM], [Object Relational Mapping],
  [REST], [Representational State Transfer],
  [SRS], [Software Requirements Specification],
  [SUS], [System Usability Scale],
  [UI], [User Interface],
)

// ================= Main matter: arabic page numbers =================
#set page(numbering: "1")
#counter(page).update(1)

#include "chapters/01-introduction.typ"
#include "chapters/02-literature-review.typ"
#include "chapters/03-system-analysis.typ"
#include "chapters/04-system-design.typ"
#include "chapters/05-implementation.typ"
#include "chapters/06-testing.typ"
#include "chapters/07-results.typ"
#include "chapters/08-conclusion.typ"
#include "chapters/references.typ"
#include "chapters/appendix.typ"
