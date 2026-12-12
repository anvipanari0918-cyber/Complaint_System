// Resolution deadline from priority and the SLA rules table (BR-3, FR-24).
const DEFAULT_DAYS = { HIGH: 2, MEDIUM: 5, LOW: 7 };

async function resolutionDays(tx, priority) {
  const rule = await tx.slaRule.findUnique({ where: { priority } });
  return rule ? rule.resolutionDays : DEFAULT_DAYS[priority];
}

async function computeDueAt(tx, priority, from = new Date()) {
  const days = await resolutionDays(tx, priority);
  return new Date(from.getTime() + days * 24 * 60 * 60 * 1000);
}

module.exports = { DEFAULT_DAYS, resolutionDays, computeDueAt };
