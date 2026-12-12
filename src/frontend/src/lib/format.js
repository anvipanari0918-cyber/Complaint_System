// Labels and formatting shared across pages. Status rules mirror src/backend/src/services/workflow.js (BR-2).

export const STATUS = {
  SUBMITTED: { label: "Submitted", hint: "Received and given a tracking ID" },
  UNDER_REVIEW: { label: "Under review", hint: "The responsible person is checking it" },
  IN_PROGRESS: { label: "In progress", hint: "Action is being taken" },
  ESCALATED: { label: "Escalated", hint: "Deadline passed; sent to the grievance cell" },
  RESOLVED: { label: "Resolved", hint: "Fixed; you can reopen it within 7 days" },
  REJECTED: { label: "Rejected", hint: "Closed with a reason" },
  WITHDRAWN: { label: "Withdrawn", hint: "Withdrawn by the student" },
};
export const STATUS_ORDER = ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "ESCALATED", "RESOLVED", "REJECTED", "WITHDRAWN"];
export const OPEN_STATUSES = ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "ESCALATED"];

export const PRIORITY = { HIGH: "High", MEDIUM: "Medium", LOW: "Low" };

// Status changes staff and admins may choose from (the server checks again).
const NEXT = {
  SUBMITTED: { ADMIN: [] },
  UNDER_REVIEW: { STAFF: ["IN_PROGRESS", "REJECTED"], ADMIN: ["IN_PROGRESS", "REJECTED"] },
  IN_PROGRESS: { STAFF: ["RESOLVED"], ADMIN: ["RESOLVED"] },
  ESCALATED: { ADMIN: ["IN_PROGRESS", "RESOLVED", "REJECTED"] },
};
export const nextStatuses = (status, role) => NEXT[status]?.[role] || [];
export const needsRemark = (status) => status === "RESOLVED" || status === "REJECTED";
export const MIN_REMARK = 20;

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const fmtDate = (d) => (d ? dateFmt.format(new Date(d)) : "—");
export const fmtDateTime = (d) => (d ? timeFmt.format(new Date(d)) : "—");

const DAY = 86400000;
export function relative(d) {
  const diff = new Date(d).getTime() - Date.now();
  const abs = Math.abs(diff);
  const unit = abs < 3600000 ? [Math.max(1, Math.round(abs / 60000)), "minute"] : abs < DAY ? [Math.round(abs / 3600000), "hour"] : [Math.round(abs / DAY), "day"];
  const text = `${unit[0]} ${unit[1]}${unit[0] === 1 ? "" : "s"}`;
  return diff >= 0 ? `in ${text}` : `${text} ago`;
}

// "Due in 2 days" / "Overdue by 1 day"; closed complaints show no deadline.
export function dueText(c) {
  if (!OPEN_STATUSES.includes(c.status)) return null;
  const diff = new Date(c.dueAt).getTime() - Date.now();
  const days = Math.round(Math.abs(diff) / DAY);
  const hours = Math.round(Math.abs(diff) / 3600000);
  const span = days >= 1 ? `${days} day${days === 1 ? "" : "s"}` : `${hours} hour${hours === 1 ? "" : "s"}`;
  return diff >= 0 ? `Due in ${span}` : `Overdue by ${span}`;
}

export const fileSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
