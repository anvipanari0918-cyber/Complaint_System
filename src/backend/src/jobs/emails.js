// Email delivery (FR-26, FR-27): every in-app notification is also emailed to its recipient.
// Runs every minute. A notification is claimed by setting emailSentAt before sending, so two
// runs never send the same email; if sending fails the claim is released and the next run
// tries again. Notifications older than a day are not emailed (stale news).
const prisma = require("../db");
const mailer = require("../services/mailer");
const E = require("../services/emails");

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

async function sendPendingEmails(now = new Date(), { limit = 50, logger = console } = {}) {
  const pending = await prisma.notification.findMany({
    where: { emailSentAt: null, createdAt: { gte: new Date(now.getTime() - MAX_AGE_MS) }, user: { isActive: true } },
    include: { user: { select: { email: true } }, complaint: { select: { code: true, title: true } } },
    orderBy: { id: "asc" },
    take: limit,
  });
  let sent = 0;
  let failed = 0;
  for (const n of pending) {
    const { count } = await prisma.notification.updateMany({ where: { id: n.id, emailSentAt: null }, data: { emailSentAt: new Date() } });
    if (!count) continue; // another run took it
    try {
      await mailer.sendMail({ to: n.user.email, ...E.forNotification(n) });
      sent += 1;
    } catch (e) {
      failed += 1;
      await prisma.notification.update({ where: { id: n.id }, data: { emailSentAt: null } });
      logger.error(`[emails] notification ${n.id} not sent: ${e.message}`);
    }
  }
  return { sent, failed };
}

module.exports = { sendPendingEmails };
