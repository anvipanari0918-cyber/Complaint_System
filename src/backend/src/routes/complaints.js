// Complaint endpoints (design/api.md "Complaints"). Business logic lives in services/complaints.js.
const express = require("express");
const { z } = require("zod");
const config = require("../config");
const validate = require("../middleware/validate");
const { authenticate, requireRole } = require("../middleware/auth");
const { upload, checkMagicBytes } = require("../middleware/upload");
const svc = require("../services/complaints");
const { complaintSummary, complaintDetail } = require("../services/serialize");
const { S } = require("../services/workflow");

const STATUSES = Object.values(S);
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
// Form fields arrive as strings in multipart requests; accept both "true" and true.
const bool = z.preprocess((v) => (v === "true" || v === "on" ? true : v === "false" || v === "" ? false : v), z.boolean());
const optionalText = (max) => z.preprocess((v) => (v === "" ? undefined : v), z.string().trim().max(max).optional());

const createSchema = z.object({
  categoryId: z.coerce.number({ error: "Choose a category" }).int("Choose a category").positive("Choose a category"),
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(150),
  description: z.string().trim().min(20, "Describe the problem in at least 20 characters").max(5000),
  location: optionalText(150),
  isAnonymous: bool.default(false),
  urgent: bool.default(false),
  priorityReason: optionalText(255),
});

const listSchema = z.object({
  status: z
    .string()
    .transform((v) => v.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean))
    .pipe(z.array(z.enum(STATUSES)))
    .optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignedTo: z.union([z.literal("none"), z.coerce.number().int().positive()]).optional(),
  overdue: bool.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  q: z.string().trim().min(1).max(100).optional(),
  sort: z.enum(["newest", "oldest", "due"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const statusSchema = z.object({ status: z.enum(STATUSES), remark: z.string().trim().max(2000).optional() });
const assignSchema = z.object({ staffId: z.coerce.number().int().positive() });
const prioritySchema = z.object({ priority: z.enum(PRIORITIES), reason: z.string().trim().min(5).max(255).optional() });
const noteSchema = z.object({ note: z.string().trim().min(5).max(1000) });
const withdrawSchema = z.object({ reason: z.string().trim().max(500).optional() });
const reopenSchema = z.object({ reason: z.string().trim().min(10, "Say why the problem is not solved (at least 10 characters)").max(1000) });
const feedbackSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().max(1000).optional() });
const commentSchema = z.object({ body: z.string().trim().min(1).max(2000), isInternal: z.boolean().default(false) });

const r = express.Router();
r.use(authenticate);

const detail = (req, res, c, status = 200) => res.status(status).json({ complaint: complaintDetail(c, req.user) });

// FR-6 to FR-10: create, with up to 3 attachments in the "attachments" field.
r.post(
  "/",
  requireRole("STUDENT"),
  upload.array("attachments", config.maxAttachments),
  checkMagicBytes,
  validate(createSchema),
  async (req, res) => detail(req, res, await svc.createComplaint(req.user, req.body, req.files || []), 201)
);

// FR-11, FR-17, FR-25: list, scoped by role.
r.get("/", validate(listSchema, "query"), async (req, res) => {
  const result = await svc.listComplaints(req.user, req.validQuery);
  res.json({ ...result, items: result.items.map((c) => complaintSummary(c, req.user)) });
});

// FR-12: detail with timeline.
r.get("/:code", async (req, res) => detail(req, res, await svc.getVisible(req.user, req.params.code)));

// FR-18: status update by the assigned staff member or an admin.
r.patch("/:code/status", requireRole("STAFF", "ADMIN"), validate(statusSchema), async (req, res) =>
  detail(req, res, await svc.changeStatus(req.user, req.params.code, req.body))
);

// FR-22: assign or reassign.
r.patch("/:code/assign", requireRole("ADMIN"), validate(assignSchema), async (req, res) =>
  detail(req, res, await svc.assignComplaint(req.user, req.params.code, req.body.staffId))
);

// FR-10: change priority.
r.patch("/:code/priority", requireRole("STUDENT", "ADMIN"), validate(prioritySchema), async (req, res) =>
  detail(req, res, await svc.changePriority(req.user, req.params.code, req.body))
);

// FR-20: staff sends a complaint back to the grievance cell.
r.post("/:code/forward", requireRole("STAFF"), validate(noteSchema), async (req, res) =>
  res.json(await svc.forwardToAdmin(req.user, req.params.code, req.body.note))
);

// FR-34, BR-4: staff or the admin mark a complaint as ragging or harassment.
r.post("/:code/mark-sensitive", requireRole("STAFF", "ADMIN"), validate(noteSchema), async (req, res) =>
  detail(req, res, await svc.markSensitive(req.user, req.params.code, req.body.note))
);

// FR-16, FR-15: student actions.
r.post("/:code/withdraw", requireRole("STUDENT"), validate(withdrawSchema), async (req, res) =>
  detail(req, res, await svc.withdraw(req.user, req.params.code, req.body.reason))
);
r.post("/:code/reopen", requireRole("STUDENT"), validate(reopenSchema), async (req, res) =>
  detail(req, res, await svc.reopen(req.user, req.params.code, req.body.reason))
);

// FR-14: rating after resolution.
r.post("/:code/feedback", requireRole("STUDENT"), validate(feedbackSchema), async (req, res) =>
  detail(req, res, await svc.giveFeedback(req.user, req.params.code, req.body))
);

// FR-13, FR-19: comments. Students never receive internal notes.
r.get("/:code/comments", async (req, res) => {
  const c = await svc.getVisible(req.user, req.params.code);
  res.json({ comments: complaintDetail(c, req.user).comments });
});
r.post("/:code/comments", validate(commentSchema), async (req, res) => {
  const c = await svc.getVisible(req.user, req.params.code, { student: true });
  const m = await svc.addComment(req.user, req.params.code, req.body);
  const shown = complaintDetail({ ...c, history: [], attachments: [], comments: [m] }, req.user).comments[0];
  res.status(201).json({ comment: shown });
});

module.exports = r;
