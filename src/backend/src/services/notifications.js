// In-app notifications (FR-26, FR-27). Each one is also emailed by the email job (src/jobs/emails.js).
// Messages name the complaint by code and title only, never the student, so they are
// safe to show to staff for anonymous complaints (BR-5).
const STATUS_LABEL = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  IN_PROGRESS: "In progress",
  ESCALATED: "Escalated",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

const short = (title, max = 80) => (title.length > max ? title.slice(0, max - 1) + "…" : title);

function entry(userId, complaint, type, message) {
  return { userId, complaintId: complaint.id, type, message: message.slice(0, 255) };
}

const messages = {
  assignedToYou: (c) => `New complaint ${c.code} assigned to you: ${short(c.title)}`,
  needsAssignment: (c) => `New complaint ${c.code} needs to be assigned: ${short(c.title)}`,
  statusForStudent: (c, status) => `Your complaint ${c.code} is now ${STATUS_LABEL[status]}`,
  statusForStaff: (c, status) => `Complaint ${c.code} is now ${STATUS_LABEL[status]}`,
  forwarded: (c) => `Complaint ${c.code} was forwarded to the grievance cell`,
  markedSensitiveForStudent: (c) => `Your complaint ${c.code} is now handled by the grievance cell as a ragging or harassment complaint`,
  markedSensitiveForAdmin: (c) => `Complaint ${c.code} was marked as ragging or harassment and needs your attention: ${short(c.title)}`,
  commentForStudent: (c) => `New reply on your complaint ${c.code}`,
  commentForStaff: (c) => `The student added a comment on ${c.code}`,
  reopened: (c) => `Complaint ${c.code} was reopened by the student`,
  withdrawn: (c) => `Complaint ${c.code} was withdrawn by the student`,
  escalatedForStudent: (c) => `Your complaint ${c.code} passed its deadline and was escalated to the grievance cell`,
  escalatedForStaff: (c) => `Complaint ${c.code} passed its deadline and was escalated to the grievance cell`,
  escalatedForAdmin: (c) => `Complaint ${c.code} passed its deadline and needs your attention: ${short(c.title)}`,
  dueSoon: (c) => `Complaint ${c.code} is due within 24 hours: ${short(c.title)}`,
  rated: (c, rating) => `The student rated complaint ${c.code} ${rating} out of 5`,
};

async function activeAdminIds(db) {
  const admins = await db.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
  return admins.map((a) => a.id);
}

// Removes duplicates and the person who caused the event.
function recipients(ids, actorId) {
  return [...new Set(ids.filter((id) => id && id !== actorId))];
}

function createMany(db, rows) {
  return db.notification.createMany({ data: rows });
}

module.exports = { STATUS_LABEL, messages, entry, activeAdminIds, recipients, createMany };
