// Shapes complaint records for API responses.
// BR-5: for an anonymous complaint, only the student who filed it sees their own identity.
// Responses to staff and admins never include the student's name, email or roll number.
const ANONYMOUS = { id: null, name: "Anonymous student", rollNo: null, department: null, email: null };

function personPublic(u) {
  return u ? { id: u.id, name: u.name } : null;
}

function studentFor(complaint, viewer) {
  const s = complaint.student;
  if (!s) return null;
  const isOwner = viewer.id === complaint.studentId;
  if (complaint.isAnonymous && !isOwner) return ANONYMOUS;
  return { id: s.id, name: s.name, rollNo: s.rollNo, department: s.department, email: s.email };
}

// Name shown for whoever changed a status or wrote a comment; hides the student on anonymous complaints.
function actorFor(user, complaint, viewer) {
  if (!user) return { name: "System", role: "SYSTEM" };
  if (user.id === complaint.studentId && complaint.isAnonymous && viewer.id !== complaint.studentId) {
    return { name: ANONYMOUS.name, role: "STUDENT" };
  }
  return { name: user.name, role: user.role };
}

function complaintSummary(c, viewer) {
  return {
    code: c.code,
    title: c.title,
    category: c.category ? { id: c.category.id, name: c.category.name, isSensitive: c.category.isSensitive } : undefined,
    priority: c.priority,
    status: c.status,
    isAnonymous: c.isAnonymous,
    student: studentFor(c, viewer),
    assignedTo: personPublic(c.assignedTo),
    dueAt: c.dueAt,
    isOverdue: ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS"].includes(c.status) && c.dueAt < new Date(),
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function complaintDetail(c, viewer) {
  const isStudent = viewer.role === "STUDENT";
  return {
    ...complaintSummary(c, viewer),
    description: c.description,
    location: c.location,
    priorityReason: c.priorityReason,
    resolvedAt: c.resolvedAt,
    closedAt: c.closedAt,
    reopenCount: c.reopenCount,
    timeline: (c.history || []).map((h) => ({
      from: h.fromStatus,
      to: h.toStatus,
      remark: h.remark,
      by: actorFor(h.changedBy, c, viewer),
      at: h.createdAt,
    })),
    feedback: c.feedback ? { rating: c.feedback.rating, comment: c.feedback.comment, createdAt: c.feedback.createdAt } : null, // FR-14
    attachments: (c.attachments || []).map((a) => ({ id: a.id, fileName: a.fileName, mimeType: a.mimeType, sizeBytes: a.sizeBytes, createdAt: a.createdAt })),
    comments: (c.comments || [])
      .filter((m) => !(isStudent && m.isInternal)) // FR-19: students never see internal notes
      .map((m) => ({
        id: m.id,
        body: m.body,
        isInternal: m.isInternal,
        author: actorFor(m.author, c, viewer),
        createdAt: m.createdAt,
      })),
  };
}

module.exports = { complaintSummary, complaintDetail, ANONYMOUS };
