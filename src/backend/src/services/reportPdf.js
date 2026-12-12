// Summary report as PDF (FR-32), built with PDFKit from the same figures as the dashboard.
// Uses the app's colours: navy text and rules, tangerine only for the small accent dot.
const PDFDocument = require("pdfkit");
const config = require("../config");

const INK = "#172B46";
const SOFT = "#4A5B73";
const ACCENT = "#FFB17A";
const LINE = "#B9CAD3";
const STATUS_LABEL = { SUBMITTED: "Submitted", UNDER_REVIEW: "Under review", IN_PROGRESS: "In progress", ESCALATED: "Escalated", RESOLVED: "Resolved", REJECTED: "Rejected", WITHDRAWN: "Withdrawn" };

const day = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: config.jobTimezone }).format(d);
const stamp = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: config.jobTimezone }).format(d);
const duration = (h) => (h == null ? "–" : h < 48 ? `${h} h` : `${Math.round((h / 24) * 10) / 10} days`);
const monthName = (k) => new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${k}-01T00:00:00Z`));

function renderSummaryPdf(data, { categoryName } = {}) {
  const doc = new PDFDocument({ size: "A4", margin: 56, info: { Title: "CampusVoice complaint report", Author: "CampusVoice" } });
  const left = doc.page.margins.left;
  const width = doc.page.width - left - doc.page.margins.right;

  const rule = () => {
    doc.moveTo(left, doc.y).lineTo(left + width, doc.y).lineWidth(0.6).strokeColor(INK).stroke();
    doc.moveDown(0.6);
  };
  const ensure = (h) => {
    if (doc.y + h > doc.page.height - doc.page.margins.bottom) doc.addPage();
  };
  const heading = (t) => {
    ensure(80);
    doc.moveDown(0.8).font("Times-Roman").fontSize(15).fillColor(INK).text(t, left, doc.y);
    doc.moveDown(0.3);
    rule();
  };
  // Simple table: thin rules between rows, numbers right-aligned.
  const table = (cols, rows) => {
    const widths = cols.map((c) => c.w * width);
    const drawRow = (cells, bold) => {
      ensure(20);
      const y = doc.y;
      let x = left;
      doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(9.5).fillColor(bold ? INK : INK);
      cells.forEach((v, i) => {
        doc.text(String(v), x + 2, y, { width: widths[i] - 4, align: cols[i].align || "left" });
        x += widths[i];
      });
      doc.y = y + 16;
      doc.moveTo(left, doc.y - 3).lineTo(left + width, doc.y - 3).lineWidth(0.3).strokeColor(LINE).stroke();
    };
    drawRow(cols.map((c) => c.label), true);
    rows.forEach((r) => drawRow(r, false));
    doc.x = left;
  };

  // Title block
  doc.circle(left + 4, 64, 4).fill(ACCENT);
  doc.font("Helvetica").fontSize(9).fillColor(SOFT).text("CAMPUSVOICE · COMPLAINT & GRIEVANCE DESK", left + 14, 60, { characterSpacing: 0.8 });
  doc.moveDown(0.6).font("Times-Roman").fontSize(24).fillColor(INK).text("Complaint report", left);
  const period = data.filters.from || data.filters.to
    ? `${data.filters.from ? day(new Date(data.filters.from)) : "the beginning"} to ${data.filters.to ? day(new Date(data.filters.to)) : "today"}`
    : "All complaints";
  doc.font("Helvetica").fontSize(10).fillColor(SOFT)
    .text(`Period: ${period}${categoryName ? ` · Category: ${categoryName}` : ""}`)
    .text(`Generated ${stamp(data.generatedAt)}`);
  doc.moveDown(0.8);
  rule();

  // Key figures
  const t = data.totals;
  const figures = [
    ["Complaints", t.total],
    ["Open", t.open],
    ["Overdue", t.overdue],
    ["Resolved", t.resolved],
    ["Average resolution", duration(data.resolution.avgHours)],
    ["Resolved on time", data.resolution.withinDeadlinePct == null ? "–" : `${data.resolution.withinDeadlinePct}%`],
    ["Average rating", data.rating.average == null ? "–" : `${data.rating.average} / 5 (${data.rating.count})`],
  ];
  const colW = width / 4;
  const top = doc.y;
  figures.forEach(([label, value], i) => {
    const x = left + (i % 4) * colW;
    const y = top + Math.floor(i / 4) * 48;
    doc.font("Times-Roman").fontSize(18).fillColor(INK).text(String(value), x, y, { width: colW - 8 });
    doc.font("Helvetica").fontSize(8.5).fillColor(SOFT).text(label, x, y + 22, { width: colW - 8 });
  });
  doc.y = top + 2 * 48;
  doc.x = left;

  heading("By status");
  table([{ label: "Status", w: 0.7 }, { label: "Complaints", w: 0.3, align: "right" }], data.byStatus.map((s) => [STATUS_LABEL[s.status], s.count]));

  heading("By category");
  table(
    [{ label: "Category", w: 0.4 }, { label: "Total", w: 0.13, align: "right" }, { label: "Open", w: 0.13, align: "right" }, { label: "Resolved", w: 0.14, align: "right" }, { label: "Avg. resolution", w: 0.2, align: "right" }],
    data.byCategory.length ? data.byCategory.map((c) => [c.name, c.total, c.open, c.resolved, duration(c.avgResolutionHours)]) : [["No complaints in this period", "", "", "", ""]],
  );

  if (data.monthly.length) {
    heading("By month");
    table([{ label: "Month", w: 0.5 }, { label: "Submitted", w: 0.25, align: "right" }, { label: "Resolved", w: 0.25, align: "right" }], data.monthly.map((m) => [monthName(m.month), m.submitted, m.resolved]));
  }

  heading("Student ratings");
  table([{ label: "Rating", w: 0.7 }, { label: "Complaints", w: 0.3, align: "right" }], [...data.rating.distribution].reverse().map((r) => [`${r.rating} out of 5`, r.count]));

  doc.moveDown(1.2).font("Helvetica").fontSize(8).fillColor(SOFT)
    .text("Anonymous complaints are counted but never identified. Resolution time runs from submission to resolution.", left, doc.y, { width });
  doc.end();
  return doc;
}

module.exports = { renderSummaryPdf };
