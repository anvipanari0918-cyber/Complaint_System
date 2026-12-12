// Daily escalation (FR-28, BR-2, BR-3): complaints still being worked on after their deadline
// move to Escalated, with a system entry in the history and notifications to the student,
// the assigned staff member and every admin (the grievance cell).
const prisma = require("../db");
const config = require("../config");
const { S, canTransition } = require("../services/workflow");
const N = require("../services/notifications");

const WORKING = [S.SUBMITTED, S.UNDER_REVIEW, S.IN_PROGRESS];
const dateText = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: config.jobTimezone }).format(d);

async function escalateOverdue(now = new Date()) {
  const overdue = await prisma.complaint.findMany({
    where: { status: { in: WORKING }, dueAt: { lt: now } },
    select: { id: true, code: true, title: true, status: true, dueAt: true, studentId: true, assignedToId: true },
    orderBy: { dueAt: "asc" },
  });
  if (!overdue.length) return { escalated: 0 };
  const admins = await N.activeAdminIds(prisma);
  let escalated = 0;
  for (const c of overdue) {
    if (!canTransition(c.status, S.ESCALATED, "SYSTEM")) continue;
    const done = await prisma.$transaction(async (tx) => {
      // Only if nobody changed the status since it was read.
      const { count } = await tx.complaint.updateMany({ where: { id: c.id, status: c.status }, data: { status: S.ESCALATED } });
      if (!count) return false;
      await tx.statusHistory.create({
        data: {
          complaintId: c.id,
          fromStatus: c.status,
          toStatus: S.ESCALATED,
          changedById: null,
          remark: `Deadline passed (${dateText(c.dueAt)}); escalated to the grievance cell automatically`,
        },
      });
      const rows = [N.entry(c.studentId, c, "ESCALATED", N.messages.escalatedForStudent(c))];
      if (c.assignedToId && !admins.includes(c.assignedToId)) rows.push(N.entry(c.assignedToId, c, "ESCALATED", N.messages.escalatedForStaff(c)));
      for (const id of admins) rows.push(N.entry(id, c, "ESCALATED", N.messages.escalatedForAdmin(c)));
      await N.createMany(tx, rows);
      return true;
    });
    if (done) escalated += 1;
  }
  return { escalated };
}

module.exports = { escalateOverdue };
