// Dashboard figures, staff statistics and exports (FR-30 to FR-33).
// Figures are computed in JavaScript from one query: simple to check, and fast enough for a
// college (a few thousand complaints a year).
const prisma = require("../db");
const config = require("../config");
const { S, OPEN } = require("./workflow");
const { ANONYMOUS } = require("./serialize");

const WORKING = [S.SUBMITTED, S.UNDER_REVIEW, S.IN_PROGRESS];
const HOUR_MS = 60 * 60 * 1000;
const monthKey = (d) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: config.jobTimezone }).format(d).slice(0, 7);
const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

function whereFor({ from, to, categoryId } = {}) {
  const where = {};
  if (from || to) where.createdAt = { ...(from && { gte: from }), ...(to && { lte: to }) };
  if (categoryId) where.categoryId = categoryId;
  return where;
}

// Months from the first to the last date, at most the 12 most recent.
function monthRange(dates) {
  if (!dates.length) return [];
  const keys = dates.map(monthKey).sort();
  let [y, m] = keys[0].split("-").map(Number);
  const last = keys[keys.length - 1];
  const out = [];
  for (;;) {
    const k = `${y}-${String(m).padStart(2, "0")}`;
    out.push(k);
    if (k >= last) break;
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return out.slice(-12);
}

async function summary(filters = {}, now = new Date()) {
  const where = whereFor(filters);
  const [rows, categories] = await Promise.all([
    prisma.complaint.findMany({
      where,
      select: { status: true, categoryId: true, createdAt: true, resolvedAt: true, dueAt: true, feedback: { select: { rating: true } } },
    }),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const count = (pred) => rows.filter(pred).length;
  const totals = {
    total: rows.length,
    open: count((c) => OPEN.includes(c.status)),
    overdue: count((c) => WORKING.includes(c.status) && c.dueAt < now),
    escalated: count((c) => c.status === S.ESCALATED),
    resolved: count((c) => c.status === S.RESOLVED),
    rejected: count((c) => c.status === S.REJECTED),
    withdrawn: count((c) => c.status === S.WITHDRAWN),
  };
  const byStatus = Object.values(S).map((status) => ({ status, count: count((c) => c.status === status) }));

  const resolved = rows.filter((c) => c.status === S.RESOLVED && c.resolvedAt);
  const hours = (c) => (c.resolvedAt - c.createdAt) / HOUR_MS;
  const resolution = {
    count: resolved.length,
    avgHours: round1(avg(resolved.map(hours))),
    medianHours: round1(median(resolved.map(hours))),
    withinDeadlinePct: resolved.length ? Math.round((100 * resolved.filter((c) => c.resolvedAt <= c.dueAt).length) / resolved.length) : null,
  };

  const byCategory = categories
    .map((cat) => {
      const mine = rows.filter((c) => c.categoryId === cat.id);
      const done = mine.filter((c) => c.status === S.RESOLVED && c.resolvedAt);
      return {
        id: cat.id,
        name: cat.name,
        total: mine.length,
        open: mine.filter((c) => OPEN.includes(c.status)).length,
        resolved: done.length,
        avgResolutionHours: round1(avg(done.map(hours))),
      };
    })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  const ratings = rows.filter((c) => c.feedback).map((c) => c.feedback.rating);
  const rating = {
    count: ratings.length,
    average: round1(avg(ratings)),
    distribution: [1, 2, 3, 4, 5].map((r) => ({ rating: r, count: ratings.filter((x) => x === r).length })),
  };

  const months = monthRange([...rows.map((c) => c.createdAt), ...resolved.map((c) => c.resolvedAt)]);
  const monthly = months.map((month) => ({
    month,
    submitted: rows.filter((c) => monthKey(c.createdAt) === month).length,
    resolved: resolved.filter((c) => monthKey(c.resolvedAt) === month).length,
  }));

  return { filters: { from: filters.from || null, to: filters.to || null, categoryId: filters.categoryId || null }, generatedAt: now, totals, byStatus, byCategory, resolution, rating, monthly };
}

// First instant of the current month in JOB_TIMEZONE (any zone is within 14 hours of UTC).
function startOfMonth(now) {
  const key = monthKey(now);
  const [y, m] = key.split("-").map(Number);
  let t = Date.UTC(y, m - 1, 1) - 14 * HOUR_MS;
  while (monthKey(new Date(t)) !== key) t += 15 * 60 * 1000;
  return new Date(t);
}

// FR-33: a staff member's own figures.
async function staffStats(user, now = new Date()) {
  const monthStart = startOfMonth(now);
  const [open, overdue, resolvedThisMonth, rating] = await Promise.all([
    prisma.complaint.count({ where: { assignedToId: user.id, status: { in: OPEN } } }),
    prisma.complaint.count({ where: { assignedToId: user.id, status: { in: WORKING }, dueAt: { lt: now } } }),
    prisma.complaint.count({ where: { assignedToId: user.id, status: S.RESOLVED, resolvedAt: { gte: monthStart } } }),
    prisma.feedback.aggregate({ where: { complaint: { assignedToId: user.id } }, _avg: { rating: true }, _count: true }),
  ]);
  return { open, overdue, resolvedThisMonth, averageRating: round1(rating._avg.rating), ratingCount: rating._count };
}

// ---------- CSV (FR-32) ----------
const dateTime = (d) => (d ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: config.jobTimezone }).format(d) : "");
// Quotes every cell, and stops spreadsheet programs from treating text as a formula.
function cell(v) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

const CSV_COLUMNS = ["Complaint ID", "Title", "Category", "Priority", "Status", "Student", "Roll no.", "Assigned to", "Submitted", "Due", "Resolved", "Closed", "Overdue", "Rating"];

async function complaintsCsv(filters = {}, now = new Date()) {
  const rows = await prisma.complaint.findMany({
    where: whereFor(filters),
    include: { student: true, category: true, assignedTo: true, feedback: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  const lines = [CSV_COLUMNS.map(cell).join(",")];
  for (const c of rows) {
    // BR-5: reports never show who filed an anonymous complaint.
    const student = c.isAnonymous ? { name: ANONYMOUS.name, rollNo: "" } : c.student;
    lines.push(
      [
        c.code, c.title, c.category.name, c.priority, c.status, student.name, student.rollNo || "",
        c.assignedTo ? c.assignedTo.name : "", dateTime(c.createdAt), dateTime(c.dueAt), dateTime(c.resolvedAt), dateTime(c.closedAt),
        WORKING.includes(c.status) && c.dueAt < now ? "Yes" : "No", c.feedback ? c.feedback.rating : "",
      ].map(cell).join(","),
    );
  }
  return "﻿" + lines.join("\r\n") + "\r\n"; // BOM so Excel reads UTF-8
}

module.exports = { summary, staffStats, complaintsCsv, monthKey, startOfMonth };
