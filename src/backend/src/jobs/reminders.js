// Daily deadline reminder (FR-29): tells the assigned grievance cell member about complaints due
// within the next 24 hours. At most one reminder per complaint and person in 24 hours,
// so running the job twice on a day sends nothing new.
const prisma = require("../db");
const { S } = require("../services/workflow");
const N = require("../services/notifications");

const DAY_MS = 24 * 60 * 60 * 1000;

async function remindDueSoon(now = new Date()) {
  const soon = await prisma.complaint.findMany({
    where: {
      status: { in: [S.SUBMITTED, S.UNDER_REVIEW, S.IN_PROGRESS] },
      assignedToId: { not: null },
      dueAt: { gte: now, lte: new Date(now.getTime() + DAY_MS) },
    },
    select: { id: true, code: true, title: true, assignedToId: true },
  });
  if (!soon.length) return { reminded: 0 };
  const recent = await prisma.notification.findMany({
    where: { type: "DEADLINE_REMINDER", complaintId: { in: soon.map((c) => c.id) }, createdAt: { gte: new Date(now.getTime() - DAY_MS) } },
    select: { complaintId: true, userId: true },
  });
  const already = new Set(recent.map((r) => `${r.complaintId}:${r.userId}`));
  const rows = soon
    .filter((c) => !already.has(`${c.id}:${c.assignedToId}`))
    .map((c) => N.entry(c.assignedToId, c, "DEADLINE_REMINDER", N.messages.dueSoon(c)));
  if (rows.length) await N.createMany(prisma, rows);
  return { reminded: rows.length };
}

module.exports = { remindDueSoon };
