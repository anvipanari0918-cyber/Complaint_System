---
name: CampusVoice
description: A college complaint and grievance register in the plain style of a university ERP / student information system.
colors:
  page: "#f3f5f8"
  panel: "#ffffff"
  ink: "#1d2733"
  ink-soft: "#556070"
  brand: "#1d4e89"
  brand-dark: "#163d6b"
  brand-tint: "#e8f0f9"
  line: "#d6dce4"
  line-strong: "#848fa0"
  info-bg: "#e8f0f9"
  info: "#1d4e89"
  progress-bg: "#fdf3d8"
  progress: "#6f5000"
  escalated-bg: "#fde9dc"
  escalated: "#8f3a0b"
  success-bg: "#e4f2e8"
  success: "#1d6332"
  danger-bg: "#fbe8e8"
  danger: "#b42318"
  neutral-bg: "#eceff3"
  neutral: "#4a5565"
  chart-1: "#1d4e89"
  chart-2: "#b9561a"
  grid: "#e5e9ef"
typography:
  headline:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.25
  panel-title:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.25
  figure:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    fontFeature: "tnum"
  body:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  table:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  small:
    fontFamily: "Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  badge: "3px"
  ui: "4px"
  card: "6px"
spacing:
  cell-y: "0.6rem"
  cell-x: "0.75rem"
  panel-head-y: "0.75rem"
  panel-head-x: "1rem"
  gutter-phone: "16px"
  gutter-desktop: "24px"
  stack: "24px"
components:
  header-bar:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.panel}"
    height: "56px"
  module-tab:
    textColor: "{colors.ink}"
    typography: "{typography.table}"
    padding: "12px 12px"
  module-tab-active:
    textColor: "{colors.brand}"
  surface:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.card}"
  panel-head:
    backgroundColor: "#f8f9fb"
    typography: "{typography.panel-title}"
    padding: "{spacing.panel-head-y} {spacing.panel-head-x}"
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.panel}"
    rounded: "{rounded.ui}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.brand-dark}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ui}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.panel}"
    rounded: "{rounded.ui}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  button-small:
    padding: "0.3rem 0.75rem"
    height: "2rem"
  input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ui}"
    padding: "0.45rem 0.65rem"
    height: "2.5rem"
  ledger-header:
    backgroundColor: "#f0f2f5"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    padding: "0.55rem 0.75rem"
  ledger-cell:
    typography: "{typography.table}"
    padding: "{spacing.cell-y} {spacing.cell-x}"
  status-badge:
    rounded: "{rounded.badge}"
    padding: "0.125rem 0.625rem"
  status-badge-under-review:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.info}"
  status-badge-in-progress:
    backgroundColor: "{colors.progress-bg}"
    textColor: "{colors.progress}"
  status-badge-escalated:
    backgroundColor: "{colors.escalated-bg}"
    textColor: "{colors.escalated}"
  status-badge-resolved:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success}"
  status-badge-rejected:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger}"
  status-badge-submitted:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.neutral}"
  toast:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success}"
    rounded: "{rounded.ui}"
    padding: "0.625rem 1rem"
---

# Design System: CampusVoice

## Overview

**Creative North Star: "The College Office Register"**

CampusVoice looks like the screens a college already runs on: the university ERP or student information system that students check for results and office staff keep open all day. A blue header bar carries the mark and the user menu, a white menu bar lists the modules, and every page below is a title row followed by bordered white panels holding tables, forms and a status history. Nothing on screen is there to impress; everything is there to be read, filled in or acted on. Convention is the goal, and craft is measured against good university portals, not against marketing sites.

The system is flat, light and formal. One institutional blue does all the brand work (header, primary buttons, links, selection, the active tab and the progress track); colour beyond it appears only as status, and every status keeps its own mark and its own label so meaning never rests on hue. One system font stack, sizes from 12 to 24 px, hierarchy by weight. Motion is limited to short fades as things appear.

Rejected on purpose: the AI landing-page look (serif display headlines, pastel glows, floating ornaments, glass, eyebrow labels, showy motion), marketing heroes, decorative illustrations, big hero numbers and the earlier "Ice Blue + Tangerine" world.

**Key Characteristics:**
- Blue header bar over a white module-tab bar on every signed-in page.
- Light grey page, white panels with a 1 px cool-grey border and a 6 px radius, no shadows on panels.
- Panels open with a grey title strip (`.panel-head`); data sits in `.ledger` tables with grey header rows and hairline rows.
- One blue; status colour only as light tint with dark text of the same hue, always with a mark and a label.
- One system font stack, weight steps only, tabular figures for IDs and counts.
- Short fades only (150 to 200 ms); reduced motion cuts them to 1 ms.

## Colors

A cool, low-chroma office palette: grey page, white panels, slate text and one deep institutional blue, with six status pairs held back for badges and messages.

### Primary
- **Institutional Blue** (#1d4e89): header bar, primary buttons, links, text selection, the active module tab underline, completed steps on the progress track, the newest timeline dot, the checked checkbox and focus rings. White on it reads 8.4:1.
- **Pressed Blue** (#163d6b): hover and active state of primary buttons only.
- **Blue Wash** (#e8f0f9): selection and highlight tint; also the Under review badge background.

### Neutral
- **Office Grey** (#f3f5f8): the page background behind every panel.
- **Panel White** (#ffffff): panels, inputs, menus, the secondary button.
- **Slate Ink** (#1d2733): all body text and headings (13.8:1 on the page).
- **Muted Slate** (#556070): leads, hints, table meta, footer, labels in stacked rows (5.8:1 on the page).
- **Hairline** (#d6dce4): panel borders, table rows, dividers, the panel-head underline.
- **Field Edge** (#848fa0): the 3:1 border for inputs and secondary buttons, the timeline spine.
- Fixed greys inside component classes: panel-head strip (#f8f9fb), table header row (#f0f2f5), table row hover (#f6f8fb).

### Status pairs (tint background, dark text of the same hue)
- **Under review** blue (#e8f0f9 / #1d4e89).
- **In progress** amber (#fdf3d8 / #6f5000).
- **Escalated** burnt orange (#fde9dc / #8f3a0b).
- **Resolved** green (#e4f2e8 / #1d6332).
- **Rejected / errors** red (#fbe8e8 / #b42318); the red alone also marks High priority, field errors, the unread-count dot and the danger button.
- **Submitted / Withdrawn** grey (#eceff3 / #4a5565), told apart by mark (outline circle, dashed circle) and label.

### Chart marks
- **Chart Blue** (#1d4e89) for single series, **Chart Orange** (#b9561a) as the second series, on a **Grid** hairline (#e5e9ef); the two are separated by lightness and every chart has a table view.

### Named Rules
**The One Blue Rule.** The institutional blue is the only brand colour; any other hue on screen must be a status, an error or a chart mark.

**The Tint-and-Mark Rule.** Status colour is always a light tint with dark text of the same hue (5.5:1 or better), and always travels with its own shape mark and its text label; badge colours live only in `components/status.jsx`.

## Typography

**Sans (only family):** Segoe UI, Roboto, Noto Sans, Helvetica Neue, Arial, system-ui, sans-serif. Whatever the office PC or Android phone already has; nothing is downloaded. Hierarchy comes from weight (600 against 400) and a short size ladder.

### Hierarchy
- **Headline** (600, 24 px, 1.25): the page title in `PageHeader`, one per page.
- **Title** (600, 18 px, 1.25): section headings (h2) outside panels, empty-state titles.
- **Panel title** (600, 16 px): the `.panel-head` strip and h3.
- **Figure** (600, 24 px, tabular): counts in the count strip and stat tiles, the tracking ID on the confirmation screen. Never larger.
- **Body** (400, 15 px, 1.55): running text; leads measure up to 65ch.
- **Table** (400, 14 px): ledger cells, buttons (600), module tabs, labels (600).
- **Small** (13 px): table header cells (600), hints, field errors (600), badges.
- **Micro** (12 px): stacked-row labels, footer, progress-track step names, small badges.

### Named Rules
**The Weight-Not-Face Rule.** Headings differ from body text by weight and a few pixels only: h1 24 px, h2 18 px, panel titles 16 px, all 600; no display face, no italics for emphasis, no letter-spaced capitals.

**The Reference-Number Rule.** Complaint IDs (`CV-YYYY-NNNNNN`) and counts use tabular figures and never wrap (`.code-tag`, `.tabular`).

## Layout

- **Frame:** sticky header (56 px blue bar, then a white module-tab bar from 1024 px up; below that a hamburger opens a stacked menu). Content and header share a centred container of max 80rem (1280 px) with 16 px gutters on phones and 24 px from 768 px. A thin footer closes every page.
- **Page anatomy:** `PageHeader` (title, optional one-line lead, actions on the right; stacked on phones, divided from the content by a hairline), then panels stacked 24 px apart.
- **Grids:** 12-column splits on desktop for forms and reports (`lg:grid-cols-12`), a 2/3 + 1/3 split for the portal home and the student overview; everything collapses to one column on phones in task order (login panel straight after the intro on the home page; Take action straight after Progress on a complaint).
- **Count strip:** one bordered strip of count cells (2 columns on phones, 3 on tablets, all in one row on desktop, divided by hairlines). One strip per page.
- **Tables:** wide `.ledger` tables sit in a `relative overflow-x-auto` box; settings tables (Categories, People) use `.ledger-stack` and turn into labelled stacked rows under 640 px.
- **Breakpoints:** Tailwind defaults, used at 640, 768, 1024 and 1280 px. Everything works at 360 px without sideways scroll.

## Elevation & Depth

Flat. Panels, tables, buttons and fields have no shadow; depth is shown by a 1 px border and the grey page behind white panels.

**Shadow Vocabulary:**
- `pop` (`0 4px 12px rgb(29 39 51 / 0.14)`): only for things that float above the page: the user menu, the notification panel and the toast.

### Named Rules
**The Border-Not-Shadow Rule.** If it sits on the page, it gets a border; only something that floats over content (a menu, a popover, a toast) may cast the one `pop` shadow.

## Shapes

Small, nearly square corners throughout: 3 px for status and anonymous tags, 4 px for buttons, inputs, alerts, tooltips and the toast, 6 px for panels. Circles are reserved for functional dots: status marks, progress-track nodes, timeline dots, the initials avatar, the unread count and the numbered "How it works" steps. Dashed borders mean "nothing here yet" (`.surface-quiet` empty states) and the Withdrawn mark.

## Components

### Header bar and module tabs
The office portal frame. The blue bar holds the CampusVoice mark and wordmark, a divider and the portal name ("Student Portal" or "Grievance Cell"), the notification bell and the user menu (white initials disc, name, caret). Inside it (`.on-navy`) focus rings, links and secondary buttons switch to white. The white tab bar below lists modules at 14 px; the current tab is blue, 600, with a 2 px blue underline; hover shows a grey underline.

### Panels
`.surface`: white, 1 px hairline, 6 px radius, no shadow. Most open with `.panel-head`, a #f8f9fb strip with the 16 px title on the left and an optional "View all" link or action on the right. `.surface-quiet` (dashed Field Edge border) is only for empty states.

### Buttons
Rectangular and plain. Height 40 px (32 px for `.btn-sm`), 4 px radius, 14 px semibold label.
- **Primary:** blue fill, white text; hover/active Pressed Blue. One per area for the main action.
- **Secondary:** white, Field Edge border, ink text; hover Office Grey fill and Muted Slate border.
- **Danger:** red fill, white text, for final destructive actions (rejecting a complaint).
- **Quiet:** transparent, for icon and menu triggers; hover a 6 % ink wash (12 % white on the blue bar).
- **Disabled:** 55 % opacity, not-allowed cursor. **Focus:** 2 px blue outline, 2 px offset.

### Inputs
`TextField`, `TextArea`, `Select`, `Checkbox` with a visible 14 px semibold label, "optional" in Muted Slate where it applies, a hint under the field and an error linked by `aria-describedby`. Fields: white, Field Edge border, 4 px radius, 40 px high. Focus: blue border plus a 3 px blue ring at 25 %. Error: red border and a red semibold message. Selects carry a drawn caret; checkboxes are 18 px squares that fill blue with a white tick.

### Ledger tables
`.ledger`: 14 px cells with 0.6/0.75 rem padding, a #f0f2f5 header row in 13 px semibold, hairline rows, no zebra stripes, a faint row hover. Complaint IDs in `.code-tag`; subjects as underlined blue links; deadlines with a muted second line.

### Status badge, track and timeline (signature)
- **StatusBadge:** 3 px radius tag, tint background, dark text, 10 px shape mark (outline circle, half, three-quarters, filled, filled with tick, struck circle, dashed circle) and the label.
- **PriorityTag:** red dot and red semibold text for High; outlined dot for Medium; muted text for Low.
- **AnonymousTag:** white tag with a Field Edge border and a padlock.
- **StatusTrack:** four steps (Submitted, Under review, In progress, Resolved); done steps are blue discs with a tick on a blue line, the current step is a blue ring with a dot (orange when escalated), later steps grey rings; Rejected/Withdrawn end on a crossed node.
- **Timeline:** a vertical Field Edge spine, newest first, newest dot filled blue; remarks sit in a grey 4 px box.

### Count strip and stat tiles
Counts in one bordered `.surface` strip: a 14 px Muted Slate label (or a small StatusBadge) over a 24 px semibold tabular figure; Past deadline turns red when above zero. Each cell links to the filtered list.

### Charts
Own HTML/CSS (`components/charts.jsx`): horizontal bars 16 px thick in Chart Blue, square on the baseline and 4 px round at the data end, value at the tip, hairline grid, one bordered tooltip per mark, and a "Show as a table" view under every chart.

### Toast and alerts
The toast is a green success tint with a 4 px radius and the `pop` shadow, bottom right on desktop and bottom centre on phones, in a polite live region; it fades. Form errors are red-tint alert boxes with a 40 % red border.

## Do's and Don'ts

### Do:
- **Do** take every colour from the tokens in `src/styles/index.css`: page, panel, ink, ink-soft, brand, brand-dark, brand-tint, line, line-strong and the six status pairs.
- **Do** build each page as `PageHeader`, then `.surface` panels with a `.panel-head` strip, then `.ledger` tables, inside `AppShell` (signed in) or `AuthLayout` / the short portal home (public).
- **Do** use the shared pieces: `.btn-primary/.btn-secondary/.btn-quiet/.btn-danger`, `TextField/TextArea/Select/Checkbox`, `StatusBadge`, `StatusTrack`, `Timeline`, `EmptyState`, `useToast()`.
- **Do** give every status its mark and label, and keep badge colours in `components/status.jsx` only.
- **Do** put wide tables in a `relative overflow-x-auto` box and use `.ledger-stack` for settings tables on phones.
- **Do** keep one count strip per page, with figures no larger than 24 px.
- **Do** limit motion to the `cv-fade` fade (150 ms pages, 160 ms menus, 200 ms toast) and respect reduced motion.

### Don't:
- **Don't** add a second brand colour, gradients, glows, glass or `backdrop-filter`.
- **Don't** use web fonts, serif or display faces, italics for emphasis, or letter-spaced uppercase eyebrow labels.
- **Don't** add a marketing hero, illustrations, decorative ornaments or big hero numbers; the public home stays a short portal page.
- **Don't** put shadows on panels, cards or buttons; only menus, popovers and the toast use `pop` (`0 4px 12px rgb(29 39 51 / 0.14)`).
- **Don't** round past 6 px on rectangles or make pill buttons.
- **Don't** add hover lifts, scroll reveals, looping animation or movement on hover.
- **Don't** show an institute name or logo; the CampusVoice mark in `components/Brand.jsx` is the only brand.
