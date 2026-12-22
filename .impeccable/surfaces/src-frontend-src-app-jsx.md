---
version: 1
slug: "src-frontend-src-app-jsx"
primary_target: "src/frontend/src/App.jsx"
related_targets: []
---

# Surface brief: CampusVoice web app (whole frontend)

Scope: every page of src/frontend (public home, login pages, student pages, grievance cell pages). UI only;
API calls, routes and behaviour unchanged. Mode: Operate (the public home is a short portal page, not a
landing). Audience and job: see PRODUCT.md (students on phones, grievance cell on office PCs).
Constraints: axe-core clean, 360 px without sideways scroll, existing browser tests keep passing (labels,
button names and headings they rely on stay), no invented figures.

## Direction contract

THESIS: CampusVoice is a college's own complaint register, run like the university ERP/SIS screens students
and office staff already use every day. It refuses the AI landing-page default: serif display headlines,
pastel glows, floating ornaments, glass, eyebrow labels and showy motion.

OWN-WORLD: Light grey page (#f3f5f8), white panels with 1 px cool-grey borders and 4-6 px radii, one
institutional blue (#1d4e89) for the header bar, primary buttons, links and selection; dark slate text
(#1d2733), muted slate secondary text. Status colour only in badges and alerts (blue, amber, orange, green,
red, grey tints with dark text). One system font stack (Segoe UI / Roboto / Noto Sans), sizes 13-24 px,
weight steps only. Tables with grey header rows, zebra-free hairlines; standard form controls.

STORY: A student sees what CampusVoice is, picks Student Login or registers, raises a complaint, and follows
its status in a plain table and timeline. A grievance cell member logs in with Admin Login, lands on counts
and a deadline-sorted "Your queue" table, opens a complaint, updates status with a remark.

FIRST VIEWPORT: Blue header bar (mark + "CampusVoice" + module menu + user menu). Below, a page title row
(18-24 px, bold) with actions on the right, then the work: count tiles in one bordered strip, then tables.
Public home: header, one-paragraph intro with Student Login / Admin Login / Register buttons, then a
three-step "How it works" list and a notices panel; no hero art.

FORM: seed: none (pinned) — "Make the website and the ui a standard complaint management system";
first page pinned by the user: "Short portal home" (a compact home with Student Login, Admin Login, Register and Track; no marketing hero);
references chosen by the user: "University ERP / SIS".

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
