// Complaint status rules (BR-2, BR-6). Pure functions, so they are easy to unit-test.
const { minRemarkLength } = require("../config");

const S = {
  SUBMITTED: "SUBMITTED",
  UNDER_REVIEW: "UNDER_REVIEW",
  IN_PROGRESS: "IN_PROGRESS",
  ESCALATED: "ESCALATED",
  RESOLVED: "RESOLVED",
  REJECTED: "REJECTED",
  WITHDRAWN: "WITHDRAWN",
};

const OPEN = [S.SUBMITTED, S.UNDER_REVIEW, S.IN_PROGRESS, S.ESCALATED];

// Who may move a complaint from one status to another. "SYSTEM" = automatic (assignment, escalation job).
const TRANSITIONS = {
  [S.SUBMITTED]: { [S.UNDER_REVIEW]: ["SYSTEM", "ADMIN"], [S.ESCALATED]: ["SYSTEM"], [S.WITHDRAWN]: ["STUDENT"] },
  [S.UNDER_REVIEW]: {
    [S.IN_PROGRESS]: ["STAFF", "ADMIN"],
    [S.REJECTED]: ["STAFF", "ADMIN"],
    [S.ESCALATED]: ["SYSTEM"],
    [S.WITHDRAWN]: ["STUDENT"],
  },
  [S.IN_PROGRESS]: { [S.RESOLVED]: ["STAFF", "ADMIN"], [S.ESCALATED]: ["SYSTEM"], [S.WITHDRAWN]: ["STUDENT"] },
  [S.ESCALATED]: { [S.IN_PROGRESS]: ["ADMIN"], [S.RESOLVED]: ["ADMIN"], [S.REJECTED]: ["ADMIN"] },
  [S.RESOLVED]: { [S.IN_PROGRESS]: ["STUDENT"] }, // reopen within 7 days (FR-15)
  [S.REJECTED]: {},
  [S.WITHDRAWN]: {},
};

function canTransition(from, to, actor) {
  return (TRANSITIONS[from]?.[to] || []).includes(actor);
}

function remarkRequired(to) {
  return to === S.RESOLVED || to === S.REJECTED; // BR-6
}

function checkRemark(to, remark) {
  if (!remarkRequired(to)) return null;
  const len = (remark || "").trim().length;
  return len >= minRemarkLength ? null : `A remark of at least ${minRemarkLength} characters is required`;
}

module.exports = { S, OPEN, TRANSITIONS, canTransition, remarkRequired, checkRemark };
