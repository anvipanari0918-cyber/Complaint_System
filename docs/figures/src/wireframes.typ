// CampusVoice UI wireframes (report §4.7). Low-fidelity, grayscale.
// Each page is one screen; build.sh exports them as wireframe-1.svg ... wireframe-6.svg.
#set text(font: ("Liberation Sans", "DejaVu Sans"), size: 9pt, fill: rgb("#333333"))
#let line-c = rgb("#9a9a9a")
#let fill-c = rgb("#f1f1f1")
#let dark = rgb("#555555")

#let bar(title, right: none) = block(width: 100%, fill: dark, inset: (x: 10pt, y: 8pt), radius: 3pt,
  grid(columns: (1fr, auto), text(fill: white, weight: "bold", size: 10pt, title), if right != none { text(fill: white, right) }))
#let field(label, h: 22pt, hint: "") = block(width: 100%, below: 8pt)[
  #text(size: 8pt, weight: "bold", label)
  #v(-4pt)
  #rect(width: 100%, height: h, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt, fill: line-c, hint))
]
#let button(label, w: 100%, primary: true) = rect(width: w, height: 24pt, radius: 3pt,
  fill: if primary { dark } else { white }, stroke: dark,
  align(center + horizon, text(fill: if primary { white } else { dark }, weight: "bold", label)))
#let badge(s) = box(inset: (x: 4pt, y: 2pt), radius: 6pt, stroke: dark, text(size: 7pt, weight: "bold", s))
#let card(body) = block(width: 100%, stroke: line-c, radius: 3pt, inset: 7pt, below: 6pt, body)
#let ph(w, h, label) = rect(width: w, height: h, fill: fill-c, stroke: line-c, align(center + horizon, text(size: 7.5pt, fill: dark, label)))
#let check(label, on: false) = [#box(width: 8pt, height: 8pt, stroke: dark, if on { align(center + horizon, text(size: 7pt)[✓]) }) #h(3pt) #label]
#let caption-strip(t) = place(bottom + left, dy: 14pt, text(size: 8pt, style: "italic", fill: dark, t))

// ---------- 1. Login (phone) ----------
#page(width: 280pt, height: 520pt, margin: 12pt)[
  #v(40pt)
  #align(center)[#ph(56pt, 56pt, "Logo") #v(4pt) #text(size: 16pt, weight: "bold")[CampusVoice] \ #text(fill: dark)[Raise it. Track it. Resolved.]]
  #v(24pt)
  #field("College email", hint: "name@college.edu")
  #field("Password", hint: "••••••••")
  #align(right, text(size: 8pt, underline[Forgot password?]))
  #v(6pt)
  #button("Log in")
  #v(10pt)
  #align(center, text(size: 8pt)[New student? #underline[Create an account]])
  #v(1fr)
  #align(center, text(size: 7.5pt, fill: dark)[Grievance cell accounts are created by an admin])
]

// ---------- 2. Student: my complaints (phone) ----------
#page(width: 280pt, height: 520pt, margin: 12pt)[
  #bar("My complaints", right: [🔔 2])
  #v(6pt)
  #button("+ New complaint")
  #v(6pt)
  #grid(columns: (1fr,) * 4, gutter: 4pt,
    ..("All", "Open", "Resolved", "Closed").map(t => rect(width: 100%, height: 16pt, stroke: line-c, radius: 8pt, fill: if t == "Open" { fill-c } else { white }, align(center + horizon, text(size: 7.5pt, t)))))
  #v(6pt)
  #card[*Projector not working in Room 204* #h(1fr) #badge("IN PROGRESS") \ #text(size: 7.5pt, fill: dark)[CV-2027-000123 · Infrastructure · Due 14 Jan]]
  #card[*Hostel water supply cut every evening* #h(1fr) #badge("UNDER REVIEW") \ #text(size: 7.5pt, fill: dark)[CV-2027-000118 · Hostel · Due 15 Jan]]
  #card[*Wrong marks in internal assessment* #h(1fr) #badge("RESOLVED") \ #text(size: 7.5pt, fill: dark)[CV-2027-000097 · Examinations · Rate it ★]]
  #card[*Library closes before posted time* #h(1fr) #badge("ESCALATED") \ #text(size: 7.5pt, fill: dark)[CV-2027-000090 · Library · Overdue]]
  #v(1fr)
  #grid(columns: (1fr,) * 3, align: center, [▣ \ #text(size: 7pt)[Complaints]], [🔔 \ #text(size: 7pt)[Alerts]], [◯ \ #text(size: 7pt)[Profile]])
]

// ---------- 3. Student: new complaint form (phone) ----------
#page(width: 280pt, height: 560pt, margin: 12pt)[
  #bar("New complaint", right: [✕])
  #v(6pt)
  #field("Category *", hint: "Select…  ▾")
  #field("Title *", hint: "Short summary (max 150 characters)")
  #field("Description *", h: 70pt, hint: "What happened, when, and who is affected")
  #field("Location", hint: "e.g. Block B, Room 204")
  #text(size: 8pt, weight: "bold")[Attachments (up to 3 files, 5 MB each)]
  #v(-2pt)
  #grid(columns: 3, gutter: 6pt, ph(60pt, 40pt, "photo.jpg ✕"), ph(60pt, 40pt, "+ Add"), [])
  #v(6pt)
  #check[Submit anonymously — the grievance cell will not see my name] \
  #check[Mark as urgent (give a reason)]
  #v(1fr)
  #button("Submit complaint")
  #v(4pt)
  #align(center, text(size: 7.5pt, fill: dark)[You will get a complaint ID and updates at every step])
]

// ---------- 4. Student: complaint detail with timeline (phone) ----------
#page(width: 280pt, height: 560pt, margin: 12pt)[
  #bar("CV-2027-000123", right: [←])
  #v(6pt)
  #text(size: 11pt, weight: "bold")[Projector not working in Room 204] \
  #badge("IN PROGRESS") #h(4pt) #text(size: 7.5pt, fill: dark)[Infrastructure · Medium priority · Due 14 Jan]
  #v(6pt)
  #card[#text(size: 8pt)[The projector in Room 204 has not turned on since Monday. Lectures are affected.] \ #ph(50pt, 30pt, "photo")]
  #text(weight: "bold")[Timeline]
  #v(2pt)
  #let step(done, t, d, r: none) = grid(columns: (12pt, 1fr), gutter: 4pt,
    circle(radius: 4pt, fill: if done { dark } else { white }, stroke: dark),
    [*#t* #h(1fr) #text(size: 7pt, fill: dark, d) #if r != none [\ #text(size: 7.5pt, fill: dark, r)]])
  #step(true, "Submitted", "09 Jan, 10:12")
  #step(true, "Under Review", "09 Jan, 14:30", r: "Assigned to Maintenance Office")
  #step(true, "In Progress", "10 Jan, 09:05", r: "\"Technician scheduled for Friday.\"")
  #step(false, "Resolved", "—")
  #v(6pt)
  #field("Add a comment", h: 34pt, hint: "Add more information…")
  #v(1fr)
  #button("Withdraw complaint", primary: false)
]

// ---------- 5. Grievance cell member: own queue (desktop) ----------
#page(width: 760pt, height: 430pt, margin: 14pt)[
  #bar("CampusVoice · Grievance Cell", right: [🔔 3 #h(8pt) Member ▾])
  #v(8pt)
  #grid(columns: (1fr,) * 4, gutter: 8pt,
    ..(("Your queue", "12"), ("Overdue", "2"), ("Waiting for a person", "3"), ("Escalated", "1")).map(((k, v)) =>
      rect(width: 100%, stroke: line-c, radius: 3pt, inset: 8pt)[#text(size: 8pt, fill: dark, k) \ #text(size: 16pt, weight: "bold", v)]))
  #v(8pt)
  #grid(columns: (1fr, auto, auto, auto), gutter: 6pt,
    rect(width: 100%, height: 20pt, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt, fill: line-c)[Search by ID or keyword]),
    rect(height: 20pt, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt)[Status: Open ▾]),
    rect(height: 20pt, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt)[Priority: All ▾]),
    rect(height: 20pt, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt)[Sort: Due date ▾]))
  #v(6pt)
  #table(columns: (auto, 1fr, auto, auto, auto, auto, auto), stroke: line-c, inset: 5pt, fill: (_, y) => if y == 0 { fill-c },
    [*ID*], [*Title*], [*Category*], [*Priority*], [*Status*], [*Due*], [*Action*],
    [CV-2027-000090], [Library closes before posted time], [Library], [High], [#badge("ESCALATED")], [*Overdue 1 day*], [Open ›],
    [CV-2027-000123], [Projector not working in Room 204], [Infrastructure], [Medium], [#badge("IN PROGRESS")], [14 Jan], [Open ›],
    [CV-2027-000118], [Hostel water supply cut every evening], [Hostel], [Medium], [#badge("UNDER REVIEW")], [15 Jan], [Open ›],
    [CV-2027-000131], [Broken bench in Seminar Hall], [Infrastructure], [Low], [#badge("UNDER REVIEW")], [18 Jan], [Open ›],
    [CV-2027-000134], [Wi-Fi not reaching 3rd floor], [Infrastructure], [Medium], [#badge("SUBMITTED")], [19 Jan], [Open ›],
  )
  #v(6pt)
  #rect(width: 100%, stroke: (dash: "dashed", paint: line-c), inset: 8pt)[
    *Update status panel (opens on "Open ›")*: status dropdown (In Progress / Resolved / Rejected), remark box (required for Resolved and Rejected, min. 20 characters), internal note, #h(2pt) "Assign / Reassign" to another member, #h(2pt) Save.]
]

// ---------- 6. Admin dashboard (desktop) ----------
#page(width: 760pt, height: 460pt, margin: 14pt)[
  #bar("CampusVoice · Grievance Cell", right: [Dashboard · Complaints · Users · Categories · Deadlines · Reports])
  #v(8pt)
  #grid(columns: (1fr, auto, auto), gutter: 6pt, [], rect(height: 20pt, stroke: line-c, radius: 2pt, inset: 5pt, text(size: 8pt)[01 Jan – 31 Jan 2027 ▾]), button("Export CSV / PDF", w: 110pt, primary: false))
  #v(6pt)
  #grid(columns: (1fr,) * 5, gutter: 8pt,
    ..(("Total", "148"), ("Open", "37"), ("Escalated", "6"), ("Avg. resolution", "3.2 days"), ("Avg. rating", "4.1 ★")).map(((k, v)) =>
      rect(width: 100%, stroke: line-c, radius: 3pt, inset: 8pt)[#text(size: 8pt, fill: dark, k) \ #text(size: 15pt, weight: "bold", v)]))
  #v(8pt)
  #grid(columns: (1.3fr, 1fr), gutter: 10pt,
    rect(width: 100%, height: 150pt, stroke: line-c, radius: 3pt, inset: 8pt)[
      *Complaints by category* #v(4pt)
      #for (k, w) in (("Infrastructure", 0.9), ("Hostel", 0.7), ("Academics", 0.55), ("Canteen", 0.4), ("Examinations", 0.3), ("Transport", 0.2)) [
        #grid(columns: (70pt, 1fr), gutter: 4pt, text(size: 7.5pt, k), rect(width: w * 100%, height: 9pt, fill: fill-c, stroke: line-c)) #v(-2pt)
      ]],
    rect(width: 100%, height: 150pt, stroke: line-c, radius: 3pt, inset: 8pt)[
      *Complaints by status* #v(6pt)
      #align(center, circle(radius: 42pt, stroke: (paint: fill-c.darken(25%), thickness: 16pt), align(center + horizon, text(size: 7.5pt, fill: dark)[donut \ chart])))
      #v(2pt) #align(center, text(size: 7.5pt, fill: dark)[Submitted · Review · In Progress · Escalated · Resolved])])
  #v(8pt)
  #rect(width: 100%, stroke: line-c, radius: 3pt, inset: 8pt)[
    *Escalated complaints needing action* #v(2pt)
    #text(size: 8pt)[CV-2027-000090 · Library closes before posted time · Library Office · overdue 1 day #h(1fr) [Reassign] [Open]] \
    #text(size: 8pt)[CV-2027-000077 · Bus 7 skips stop at main gate · Transport Office · overdue 3 days #h(1fr) [Reassign] [Open]]]
]
