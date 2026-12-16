// CampusVoice project report: styling only.
// Chapters hold content; change layout here so chapters stay easy to convert.

// Placeholder marker for sections not written yet. Shows as a red note in the PDF.
#let todo(body) = block(
  fill: rgb("#fdecea"),
  stroke: (left: 3pt + rgb("#d93025")),
  inset: 8pt,
  width: 100%,
  text(fill: rgb("#a50e0e"), size: 10pt)[*TO DO:* #body],
)

#let report(
  title: "",
  subtitle: "",
  degree: "",
  branch: "",
  students: (),
  guide: "",
  guide-designation: "",
  department: "",
  college: "",
  university: "",
  city: "",
  year: "",
  logo: none,
  body,
) = {
  set document(title: title)
  set page(
    paper: "a4",
    margin: (left: 1.5in, right: 1in, top: 1in, bottom: 1in),
  )
  set text(font: ("Times New Roman", "Liberation Serif", "TeX Gyre Termes"), size: 12pt, lang: "en")
  set par(justify: true, leading: 0.9em, spacing: 1.2em)

  // ---------------- Title page ----------------
  align(center)[
    #text(size: 18pt, weight: "bold", upper(title))
    #v(0.4em)
    #text(size: 13pt, style: "italic", subtitle)
    #v(2em)
    A Project Report submitted in partial fulfilment of the requirements \
    for the award of the degree of
    #v(0.6em)
    #text(size: 14pt, weight: "bold", degree) \
    in \
    #text(size: 14pt, weight: "bold", branch)
    #v(2em)
    *Submitted by*
    #v(0.4em)
    #for s in students [
      #s.name (#s.roll) \
    ]
    #v(1.5em)
    *Under the guidance of* \
    #guide \
    #guide-designation
    #v(2em)
    #if logo != none { image(logo, width: 3cm) } else { box(width: 3cm, height: 3cm, stroke: 0.5pt + gray, align(center + horizon, text(size: 9pt, fill: gray)[College logo])) }
    #v(1.5em)
    #text(weight: "bold", upper(department)) \
    #text(weight: "bold", upper(college)) \
    #university \
    #city \
    #year
  ]

  // ---------------- Front matter: roman page numbers ----------------
  set page(numbering: "i")
  counter(page).update(1)

  show heading: set block(above: 1.6em, below: 1em)
  show heading.where(level: 2): set text(size: 14pt)
  show heading.where(level: 3): set text(size: 12pt)

  // Chapter headings: "CHAPTER n" on its own line, new page each time
  set heading(numbering: "1.1")
  show heading.where(level: 1): it => {
    pagebreak(weak: true)
    set align(center)
    set text(size: 16pt, weight: "bold")
    if it.numbering != none {
      [CHAPTER #counter(heading).display("1")]
      linebreak()
    }
    upper(it.body)
    v(1em)
  }

  set figure(gap: 0.8em)
  show figure.caption: set text(size: 11pt)
  set table(inset: 6pt, stroke: 0.5pt, align: left + top)
  show figure.where(kind: table): set block(breakable: true)
  show figure.where(kind: table): set figure.caption(position: top)
  show figure.caption.where(kind: table): it => block(sticky: true, width: 100%, it)
  show table: set text(size: 10.5pt)
  show table: set par(justify: false)

  body
}
