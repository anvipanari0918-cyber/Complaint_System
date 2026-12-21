// CampusVoice: Software Requirements Specification (Phase 2, Milestone M2).
// Content comes from chapters/03-system-analysis.typ, so the SRS and the report stay identical.
// Compile: typst compile docs/srs.typ
#import "project-info.typ": project

#set document(title: project.title + " – Software Requirements Specification")
#set page(paper: "a4", margin: (left: 1.25in, right: 1in, top: 1in, bottom: 1in), numbering: "1")
#set text(font: ("Times New Roman", "Liberation Serif", "TeX Gyre Termes"), size: 12pt, lang: "en")
#set par(justify: true, leading: 0.8em, spacing: 1.1em)
#set heading(numbering: "1.1")
#show heading: set block(above: 1.4em, below: 0.8em)
#show heading.where(level: 1): set text(size: 14pt)
#set table(inset: 6pt, stroke: 0.5pt, align: left + top)
#show table: set text(size: 10.5pt)
#show table: set par(justify: false)
#show figure.where(kind: table): set block(breakable: true)
#show figure.where(kind: table): set figure.caption(position: top)

#align(center)[
  #v(3cm)
  #text(size: 15pt, weight: "bold")[SOFTWARE REQUIREMENTS SPECIFICATION]
  #v(0.6em)
  #text(size: 20pt, weight: "bold", upper(project.title)) \
  #text(size: 13pt, style: "italic", project.subtitle)
  #v(2cm)
  #project.students.map(s => s.name + " (" + s.roll + ")").join(linebreak()) \
  #v(1em)
  Guide: #project.guide, #project.guide-designation
  #v(2cm)
  #project.department \
  #project.college \
  #project.year
]

#v(1fr)
#table(
  columns: (auto, auto, 1fr),
  table.header([*Version*], [*Date*], [*Change*]),
  [0.1], [2026-12-10], [First draft for guide review],
  [0.2], [2026-12-11], [Requirements based on the literature review and the AICTE and UGC grievance regulations instead of interviews (Section 3.1)],
  [0.3], [2026-12-11], [Software list: charts built in HTML and CSS instead of Chart.js; PDFKit added for PDF reports (Section 3.10)],
  [0.4], [2026-12-19], [FR-34 added (mark a complaint as ragging or harassment); BR-4 extended (the sensitive category cannot be lowered or hidden), after a design review found that a ragging complaint filed under another category missed its route],
  [0.5], [2026-12-21], [Staff role removed at the team's request: the grievance cell (admin) receives and resolves every complaint. User classes reduced to Student and Admin; FR-2, FR-8, FR-12, FR-17 to FR-19, FR-21 to FR-23, FR-25, FR-27, FR-29, FR-34 and BR-5 reworded; FR-20 (forward to admin) and FR-33 (staff figures) removed],
)
#table(
  columns: (1fr, 1fr),
  [Approved by guide: #v(2em)], [Date: #v(2em)],
)
#pagebreak()

#outline(depth: 2)
#pagebreak()

#include "chapters/03-system-analysis.typ"

#heading(numbering: none)[References]
#set par(justify: false)
#set text(size: 10.5pt)
#set enum(numbering: "[1]", body-indent: 0.8em)
#include "chapters/references-list.typ"
