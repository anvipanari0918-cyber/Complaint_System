// The current user's in-app notifications (FR-26, FR-27).
const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const { notFound } = require("../utils/errors");

const r = express.Router();
r.use(authenticate);

const listSchema = z.object({
  unread: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const shape = (n) => ({
  id: n.id,
  type: n.type,
  message: n.message,
  isRead: n.isRead,
  createdAt: n.createdAt,
  complaintCode: n.complaint ? n.complaint.code : null,
});

r.get("/", validate(listSchema, "query"), async (req, res) => {
  const q = req.validQuery;
  const where = { userId: req.user.id, ...(q.unread && { isRead: false }) };
  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where, include: { complaint: { select: { code: true } } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: q.limit }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);
  res.json({ items: items.map(shape), unreadCount });
});

r.patch("/read-all", async (req, res) => {
  const { count } = await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
  res.json({ updated: count });
});

r.patch("/:id/read", async (req, res) => {
  const id = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!id.success) throw notFound("Notification");
  const { count } = await prisma.notification.updateMany({ where: { id: id.data, userId: req.user.id }, data: { isRead: true } });
  if (!count) throw notFound("Notification"); // someone else's notification looks the same as a missing one
  res.status(204).end();
});

module.exports = r;
