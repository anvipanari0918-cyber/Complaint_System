// Daily auto-close (BR-7): a resolved complaint closes 7 days after it was resolved.
// After that it can no longer be reopened (FR-15) and its rating is final (FR-14).
const prisma = require("../db");
const config = require("../config");
const { S } = require("../services/workflow");

async function closeResolved(now = new Date()) {
  const cutoff = new Date(now.getTime() - config.closeAfterDays * 24 * 60 * 60 * 1000);
  const { count } = await prisma.complaint.updateMany({
    where: { status: S.RESOLVED, closedAt: null, resolvedAt: { lte: cutoff } },
    data: { closedAt: now },
  });
  return { closed: count };
}

module.exports = { closeResolved };
