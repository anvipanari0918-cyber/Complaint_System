// Complaint use cases. Requirement and rule IDs refer to report Chapter 3.
const prisma = require("../db");
const config = require("../config");
const { S, OPEN, canTransition, checkRemark } = require("./workflow");
const { nextComplaintCode } = require("./complaintCode");
const { computeDueAt } = require("./deadlines");
const N = require("./notifications");
const { notFound, forbidden, conflict, ruleViolation, badRequest } = require("../utils/errors");

const DETAIL_INCLUDE = {
  student: true,
  category: true,
  assignedTo: true,
  history: { include: { changedBy: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
  attachments: { orderBy: { id: "asc" } },
  comments: { include: { author: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
  feedback: true,
};
const SUMMARY_INCLUDE = { student: true, category: true, assignedTo: true };

// ---------- access control (NFR-5) ----------
function canView(user, c) {
  if (user.role === "ADMIN") return true;
  if (user.role === "STUDENT") return c.studentId === user.id;
  return c.assignedToId === user.id; // STAFF
}

async function getVisible(user, code, include = DETAIL_INCLUDE) {
  const c = await prisma.complaint.findUnique({ where: { code }, include });
  if (!c || !canView(user, c)) throw notFound("Complaint"); // 404, not 403: do not reveal it exists
  return c;
}

// MySQL may abort one of two transactions that lock the same rows at once (deadlock, P2034).
// The transaction is then safe to run again.
async function withRetry(fn, attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (e.code !== "P2034" || i >= attempts) throw e;
      await new Promise((r) => setTimeout(r, 20 * i));
    }
  }
}

// ---------- create (FR-6 to FR-10, FR-21, BR-1, BR-3, BR-4) ----------
async function createComplaint(student, input, files = []) {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId }, include: { staff: true } });
  if (!category || !category.isActive) throw badRequest("Choose a valid category", [{ field: "categoryId", message: "Unknown or inactive category" }]);

  let priority = category.defaultPriority;
  let priorityReason = null;
  if (category.isSensitive) {
    priority = "HIGH"; // BR-4
  } else if (input.urgent) {
    if (!input.priorityReason) throw badRequest("Give a reason for marking the complaint urgent", [{ field: "priorityReason", message: "Required when urgent" }]);
    priority = "HIGH"; // FR-10
    priorityReason = input.priorityReason;
  }
  const assignee = category.staff && category.staff.isActive ? category.staff : null; // FR-21

  const created = await withRetry(() => prisma.$transaction(async (tx) => {
    const now = new Date();
    const code = await nextComplaintCode(tx, now);
    const dueAt = await computeDueAt(tx, priority, now);
    const complaint = await tx.complaint.create({
      data: {
        code,
        studentId: student.id,
        categoryId: category.id,
        assignedToId: assignee ? assignee.id : null,
        title: input.title,
        description: input.description,
        location: input.location || null,
        priority,
        priorityReason,
        isAnonymous: input.isAnonymous,
        status: assignee ? S.UNDER_REVIEW : S.SUBMITTED,
        dueAt,
      },
    });
    await tx.statusHistory.create({
      data: { complaintId: complaint.id, fromStatus: null, toStatus: S.SUBMITTED, changedById: student.id, remark: null },
    });
    if (assignee) {
      await tx.statusHistory.create({
        data: { complaintId: complaint.id, fromStatus: S.SUBMITTED, toStatus: S.UNDER_REVIEW, changedById: null, remark: `Assigned to ${assignee.name}` },
      });
    }
    // FR-26: tell the assigned staff member, or the admins if nobody is assigned yet.
    const toNotify = assignee ? [assignee.id] : await N.activeAdminIds(tx);
    const msg = assignee ? N.messages.assignedToYou(complaint) : N.messages.needsAssignment(complaint);
    await N.createMany(tx, N.recipients(toNotify, student.id).map((id) => N.entry(id, complaint, "ASSIGNED", msg)));
    if (files.length) {
      await tx.attachment.createMany({
        data: files.map((f) => ({
          complaintId: complaint.id,
          uploadedById: student.id,
          fileName: f.originalname.slice(0, 255),
          storedPath: f.filename,
          mimeType: f.mimetype,
          sizeBytes: f.size,
        })),
      });
    }
    return complaint;
  }));
  return prisma.complaint.findUnique({ where: { id: created.id }, include: DETAIL_INCLUDE });
}

// ---------- list (FR-11, FR-17, FR-25) ----------
async function listComplaints(user, q) {
  const where = {};
  if (user.role === "STUDENT") where.studentId = user.id;
  if (user.role === "STAFF") where.assignedToId = user.id;
  if (user.role === "ADMIN" && q.assignedTo !== undefined) where.assignedToId = q.assignedTo === "none" ? null : Number(q.assignedTo);
  if (q.status?.length) where.status = { in: q.status };
  if (q.categoryId) where.categoryId = q.categoryId;
  if (q.priority) where.priority = q.priority;
  if (q.overdue) {
    // Same meaning as isOverdue in serialize.js: still being worked on and past the deadline.
    const working = [S.SUBMITTED, S.UNDER_REVIEW, S.IN_PROGRESS];
    where.dueAt = { lt: new Date() };
    where.status = { in: (q.status?.length ? q.status : working).filter((s) => working.includes(s)) };
  }
  if (q.from || q.to) where.createdAt = { ...(q.from && { gte: q.from }), ...(q.to && { lte: q.to }) };
  if (q.q) where.OR = [{ title: { contains: q.q } }, { code: { contains: q.q } }];

  const defaultSort = user.role === "STUDENT" ? "newest" : "due";
  const sort = q.sort || defaultSort;
  const orderBy = sort === "due" ? [{ dueAt: "asc" }, { id: "asc" }] : sort === "oldest" ? [{ createdAt: "asc" }, { id: "asc" }] : [{ createdAt: "desc" }, { id: "desc" }];

  const [total, items] = await Promise.all([
    prisma.complaint.count({ where }),
    prisma.complaint.findMany({ where, include: SUMMARY_INCLUDE, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
  ]);
  return { items, total, page: q.page, pageSize: q.pageSize };
}

// ---------- status change by staff / admin (FR-18, BR-2, BR-6, BR-8) ----------
async function changeStatus(user, code, { status, remark }) {
  const c = await getVisible(user, code, {});
  const actor = user.role; // STAFF or ADMIN (route already checked)
  if (!canTransition(c.status, status, actor)) {
    throw conflict("INVALID_TRANSITION", `Cannot change status from ${c.status} to ${status}`);
  }
  const remarkError = checkRemark(status, remark);
  if (remarkError) throw ruleViolation("REMARK_REQUIRED", remarkError);

  const now = new Date();
  const data = { status };
  if (status === S.RESOLVED) data.resolvedAt = now;
  if (status === S.REJECTED) data.closedAt = now; // BR-7: rejected complaints close at once
  // Taking an escalated complaint back into work starts a new deadline; otherwise the next
  // escalation run would escalate it again at once (FR-28).
  if (c.status === S.ESCALATED && status === S.IN_PROGRESS) data.dueAt = await computeDueAt(prisma, c.priority, now);
  const notes = [N.entry(c.studentId, c, "STATUS_CHANGED", N.messages.statusForStudent(c, status))];
  if (c.assignedToId && c.assignedToId !== user.id) notes.push(N.entry(c.assignedToId, c, "STATUS_CHANGED", N.messages.statusForStaff(c, status)));
  await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data }),
    prisma.statusHistory.create({ data: { complaintId: c.id, fromStatus: c.status, toStatus: status, changedById: user.id, remark: remark?.trim() || null } }),
    N.createMany(prisma, notes),
  ]);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- priority change (FR-10, BR-3, BR-4) ----------
async function changePriority(user, code, { priority, reason }) {
  const c = await getVisible(user, code, { category: true });
  if (!OPEN.includes(c.status)) throw conflict("COMPLAINT_CLOSED", "Priority can be changed only on open complaints");
  if (c.category.isSensitive && priority !== "HIGH") throw ruleViolation("SENSITIVE_PRIORITY", "Ragging and harassment complaints are always High priority");
  if (user.role === "STUDENT") {
    if (priority !== "HIGH") throw forbidden("Students can only raise a complaint to High priority");
    if (!reason) throw badRequest("Give a reason for marking the complaint urgent", [{ field: "reason", message: "Required" }]);
  }
  if (priority === c.priority) return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
  const dueAt = await computeDueAt(prisma, priority, c.createdAt); // deadline counts from submission
  await prisma.complaint.update({
    where: { id: c.id },
    data: { priority, dueAt, ...(reason && { priorityReason: reason }) },
  });
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- assignment by admin (FR-22) ----------
async function assignComplaint(admin, code, staffId) {
  const c = await prisma.complaint.findUnique({ where: { code } });
  if (!c) throw notFound("Complaint");
  if (!OPEN.includes(c.status)) throw conflict("COMPLAINT_CLOSED", "Only open complaints can be assigned");
  const staff = await prisma.user.findUnique({ where: { id: staffId } });
  if (!staff || !staff.isActive || !["STAFF", "ADMIN"].includes(staff.role)) {
    throw badRequest("Choose an active staff member", [{ field: "staffId", message: "Not an active staff or admin account" }]);
  }
  const ops = [prisma.complaint.update({ where: { id: c.id }, data: { assignedToId: staff.id, ...(c.status === S.SUBMITTED && { status: S.UNDER_REVIEW }) } })];
  if (staff.id !== admin.id) ops.push(N.createMany(prisma, [N.entry(staff.id, c, "ASSIGNED", N.messages.assignedToYou(c))]));
  if (c.status === S.SUBMITTED) {
    ops.push(N.createMany(prisma, [N.entry(c.studentId, c, "STATUS_CHANGED", N.messages.statusForStudent(c, S.UNDER_REVIEW))]));
    ops.push(prisma.statusHistory.create({ data: { complaintId: c.id, fromStatus: S.SUBMITTED, toStatus: S.UNDER_REVIEW, changedById: admin.id, remark: `Assigned to ${staff.name}` } }));
  }
  await prisma.$transaction(ops);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- forward to admin by staff (FR-20) ----------
async function forwardToAdmin(staff, code, note) {
  const c = await getVisible(staff, code, {});
  if (!OPEN.includes(c.status)) throw conflict("COMPLAINT_CLOSED", "Only open complaints can be forwarded");
  await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data: { assignedToId: null } }),
    prisma.comment.create({ data: { complaintId: c.id, authorId: staff.id, isInternal: true, body: `Forwarded to the grievance cell: ${note}` } }),
    N.createMany(prisma, N.recipients(await N.activeAdminIds(prisma), staff.id).map((id) => N.entry(id, c, "FORWARDED", N.messages.forwarded(c)))),
  ]);
  return { code: c.code, forwarded: true };
}

// ---------- mark as ragging or harassment (FR-34, BR-4) ----------
// For a complaint filed under another category: it moves to the sensitive category, becomes High
// priority with a deadline counted from now, goes to that category's person (the grievance cell)
// or to no one so the admins pick it up, and the student and the admins are told.
async function markSensitive(user, code, note) {
  const c = await getVisible(user, code, { category: true });
  if (!OPEN.includes(c.status)) throw conflict("COMPLAINT_CLOSED", "Only open complaints can be marked as ragging or harassment");
  if (c.category.isSensitive) throw conflict("ALREADY_SENSITIVE", "This complaint is already in the ragging and harassment category");
  const target = await prisma.category.findFirst({ where: { isSensitive: true, isActive: true }, include: { staff: true }, orderBy: { id: "asc" } });
  if (!target) throw ruleViolation("NO_SENSITIVE_CATEGORY", "There is no ragging and harassment category to move it to");
  const owner = target.staff && target.staff.isActive ? target.staff : null;
  const now = new Date();
  const dueAt = await computeDueAt(prisma, "HIGH", now);
  const toAdmins = N.recipients(await N.activeAdminIds(prisma), user.id).filter((id) => id !== owner?.id);
  await prisma.$transaction([
    prisma.complaint.update({
      where: { id: c.id },
      data: { categoryId: target.id, priority: "HIGH", dueAt, assignedToId: owner ? owner.id : null },
    }),
    // BR-8: kept in the record; the status itself does not change.
    prisma.statusHistory.create({
      data: { complaintId: c.id, fromStatus: c.status, toStatus: c.status, changedById: user.id, remark: "Moved to the grievance cell as a ragging or harassment complaint, at High priority" },
    }),
    prisma.comment.create({ data: { complaintId: c.id, authorId: user.id, isInternal: true, body: `Marked as ragging or harassment: ${note}` } }),
    N.createMany(prisma, [
      N.entry(c.studentId, c, "STATUS_CHANGED", N.messages.markedSensitiveForStudent(c)),
      ...(owner && owner.id !== user.id ? [N.entry(owner.id, c, "ASSIGNED", N.messages.assignedToYou(c))] : []),
      ...toAdmins.map((id) => N.entry(id, c, "FORWARDED", N.messages.markedSensitiveForAdmin(c))),
    ]),
  ]);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- student actions: withdraw (FR-16), reopen (FR-15) ----------
async function withdraw(student, code, reason) {
  const c = await getVisible(student, code, {});
  if (!canTransition(c.status, S.WITHDRAWN, "STUDENT")) throw conflict("INVALID_TRANSITION", "This complaint can no longer be withdrawn");
  const now = new Date();
  await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data: { status: S.WITHDRAWN, closedAt: now } }),
    prisma.statusHistory.create({ data: { complaintId: c.id, fromStatus: c.status, toStatus: S.WITHDRAWN, changedById: student.id, remark: reason?.trim() || null } }),
    N.createMany(prisma, N.recipients([c.assignedToId], student.id).map((id) => N.entry(id, c, "STATUS_CHANGED", N.messages.withdrawn(c)))),
  ]);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

async function reopen(student, code, reason) {
  const c = await getVisible(student, code, {});
  if (c.status !== S.RESOLVED || c.closedAt) throw conflict("INVALID_TRANSITION", "Only resolved complaints can be reopened");
  const windowMs = config.reopenWindowDays * 24 * 60 * 60 * 1000;
  if (!c.resolvedAt || Date.now() - c.resolvedAt.getTime() > windowMs) {
    throw ruleViolation("REOPEN_WINDOW_PASSED", `Complaints can be reopened only within ${config.reopenWindowDays} days of being resolved`);
  }
  const dueAt = await computeDueAt(prisma, c.priority);
  await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data: { status: S.IN_PROGRESS, resolvedAt: null, dueAt, reopenCount: { increment: 1 } } }),
    prisma.statusHistory.create({ data: { complaintId: c.id, fromStatus: S.RESOLVED, toStatus: S.IN_PROGRESS, changedById: student.id, remark: `Reopened: ${reason.trim()}` } }),
    N.createMany(prisma, N.recipients([c.assignedToId], student.id).map((id) => N.entry(id, c, "STATUS_CHANGED", N.messages.reopened(c)))),
  ]);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- comments (FR-13, FR-19) ----------
async function addComment(user, code, { body, isInternal }) {
  const c = await getVisible(user, code, {});
  if (isInternal && user.role === "STUDENT") throw forbidden("Students cannot add internal notes");
  if (user.role === "STUDENT" && !OPEN.includes(c.status)) throw conflict("COMPLAINT_CLOSED", "Comments can be added only to open complaints");
  // FR-26: a student's comment goes to the assigned staff; a staff reply (not an internal note) goes to the student.
  const to = user.role === "STUDENT" ? N.recipients([c.assignedToId], user.id) : isInternal ? [] : N.recipients([c.studentId], user.id);
  const msg = user.role === "STUDENT" ? N.messages.commentForStaff(c) : N.messages.commentForStudent(c);
  const [comment] = await prisma.$transaction([
    prisma.comment.create({ data: { complaintId: c.id, authorId: user.id, body: body.trim(), isInternal: Boolean(isInternal) }, include: { author: true } }),
    N.createMany(prisma, to.map((id) => N.entry(id, c, "COMMENT_ADDED", msg))),
  ]);
  return comment;
}

// ---------- feedback (FR-14) ----------
// The student rates a resolved complaint. The rating can be changed (for example after a
// reopened complaint is resolved again) until the complaint closes (BR-7); then it is final.
async function giveFeedback(student, code, { rating, comment }) {
  const c = await getVisible(student, code, { feedback: true });
  if (c.status !== S.RESOLVED) throw conflict("NOT_RESOLVED", "Only resolved complaints can be rated");
  if (c.feedback && c.closedAt) throw conflict("RATING_FINAL", "This complaint is closed; its rating can no longer be changed");
  const data = { rating, comment: comment?.trim() || null };
  await prisma.$transaction([
    prisma.feedback.upsert({ where: { complaintId: c.id }, create: { complaintId: c.id, ...data }, update: { ...data, createdAt: new Date() } }),
    N.createMany(prisma, N.recipients([c.assignedToId], student.id).map((id) => N.entry(id, c, "FEEDBACK_GIVEN", N.messages.rated(c, rating)))),
  ]);
  return prisma.complaint.findUnique({ where: { id: c.id }, include: DETAIL_INCLUDE });
}

// ---------- attachments (FR-7, NFR-6) ----------
async function getAttachment(user, id) {
  const a = await prisma.attachment.findUnique({ where: { id }, include: { complaint: true } });
  if (!a || !canView(user, a.complaint)) throw notFound("Attachment");
  return a;
}

module.exports = {
  createComplaint,
  listComplaints,
  getVisible,
  changeStatus,
  changePriority,
  assignComplaint,
  forwardToAdmin,
  markSensitive,
  withdraw,
  reopen,
  addComment,
  giveFeedback,
  getAttachment,
};
