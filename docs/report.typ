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

#todo[Thank the project guide, head of department, principal, faculty, lab staff, classmates, students who took part in testing, and family.]

// ---------------- Abstract ----------------
#heading(numbering: none)[Abstract]

In most colleges, students report complaints about academics, hostels, infrastructure or harassment verbally to teachers or staff. Such complaints are not recorded, so they are hard to follow up, and students cannot see whether anything is being done. This project presents *CampusVoice*, a web-based complaint and grievance tracking system. Students submit complaints online by category, optionally with attachments or anonymously, and each complaint gets a unique ID. Staff update its status, and students are notified at every change. Complaints not resolved in time are escalated automatically, and students rate the resolution once a complaint is closed. An admin dashboard shows complaints by category, status and resolution time.

A review of 21 papers published between 2019 and 2025 found that existing college complaint systems rarely combine notifications, escalation, anonymity and feedback; CampusVoice is designed to fill that gap.

#todo[Add the implementation stack and key results (resolution time, usability score) after Phase 7.]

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
