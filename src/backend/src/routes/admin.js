// Categories and user management (FR-2, FR-21, FR-23).
const express = require("express");
const bcrypt = require("bcryptjs");
const { z } = require("zod");
const prisma = require("../db");
const validate = require("../middleware/validate");
const { authenticate, requireRole } = require("../middleware/auth");
const { userPublic } = require("../services/users");
const { BCRYPT_ROUNDS, password } = require("./auth");
const { badRequest, notFound, conflict, ruleViolation } = require("../utils/errors");

const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const idParam = (req) => {
  const p = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!p.success) throw notFound();
  return p.data;
};

async function checkStaff(staffId) {
  if (staffId == null) return;
  const u = await prisma.user.findUnique({ where: { id: staffId } });
  if (!u || !u.isActive || u.role !== "ADMIN") {
    throw badRequest("Choose an active grievance cell member", [{ field: "staffId", message: "Not an active admin account" }]);
  }
}

function categoryPublic(c, role) {
  const base = { id: c.id, name: c.name, description: c.description, isSensitive: c.isSensitive };
  if (role !== "ADMIN") return base;
  return { ...base, defaultPriority: c.defaultPriority, isActive: c.isActive, staff: c.staff ? { id: c.staff.id, name: c.staff.name } : null };
}

// ---------- categories ----------
const categories = express.Router();
categories.use(authenticate);

const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(255).nullable().optional(),
  defaultPriority: z.enum(PRIORITIES).default("MEDIUM"),
  isSensitive: z.boolean().default(false),
  isActive: z.boolean().default(true),
  staffId: z.number().int().positive().nullable().optional(),
});

// For edits: no defaults, so fields left out keep their current value.
const categoryUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().max(255).nullable(),
    defaultPriority: z.enum(PRIORITIES),
    isSensitive: z.boolean(),
    isActive: z.boolean(),
    staffId: z.number().int().positive().nullable(),
  })
  .partial()
  .strict();

// Everyone sees active categories (for the complaint form); admins also see inactive ones.
categories.get("/", async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { isActive: true };
  const list = await prisma.category.findMany({ where, include: { staff: true }, orderBy: { id: "asc" } });
  res.json({ categories: list.map((c) => categoryPublic(c, req.user.role)) });
});

categories.post("/", requireRole("ADMIN"), validate(categorySchema), async (req, res) => {
  await checkStaff(req.body.staffId);
  const data = { ...req.body, ...(req.body.isSensitive && { defaultPriority: "HIGH" }) }; // BR-4
  const c = await prisma.category.create({ data, include: { staff: true } });
  res.status(201).json({ category: categoryPublic(c, "ADMIN") });
});

categories.patch("/:id", requireRole("ADMIN"), validate(categoryUpdateSchema), async (req, res) => {
  const id = idParam(req);
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw notFound("Category");
  await checkStaff(req.body.staffId);
  const sensitive = req.body.isSensitive ?? existing.isSensitive;
  // BR-4: the ragging and harassment category stays shown and High priority.
  if (existing.isSensitive && (req.body.isActive === false || req.body.isSensitive === false)) {
    throw ruleViolation("SENSITIVE_CATEGORY_LOCKED", "The ragging and harassment category cannot be hidden or made ordinary");
  }
  const data = { ...req.body, ...(sensitive && { defaultPriority: "HIGH" }) }; // BR-4
  const c = await prisma.category.update({ where: { id }, data, include: { staff: true } });
  res.json({ category: categoryPublic(c, "ADMIN") });
});

// ---------- users (admin only) ----------
const users = express.Router();
users.use(authenticate, requireRole("ADMIN"));

const listSchema = z.object({
  role: z.enum(["STUDENT", "ADMIN"]).optional(),
  active: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  q: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.literal("ADMIN").default("ADMIN"), // FR-2: only grievance cell accounts; students register themselves
  department: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(20).optional(),
  password,
});
const updateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    role: z.enum(["STUDENT", "ADMIN"]).optional(),
    department: z.string().trim().min(2).max(100).nullable().optional(),
    phone: z.string().trim().max(20).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

users.get("/", validate(listSchema, "query"), async (req, res) => {
  const q = req.validQuery;
  const where = {
    ...(q.role && { role: q.role }),
    ...(q.active !== undefined && { isActive: q.active }),
    ...(q.q && { OR: [{ name: { contains: q.q } }, { email: { contains: q.q } }, { rollNo: { contains: q.q } }] }),
  };
  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, orderBy: { id: "asc" }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
  ]);
  res.json({ items: items.map(userPublic), total, page: q.page, pageSize: q.pageSize });
});

users.post("/", validate(createSchema), async (req, res) => {
  const { password: pw, ...rest } = req.body;
  const u = await prisma.user.create({ data: { ...rest, passwordHash: await bcrypt.hash(pw, BCRYPT_ROUNDS), emailVerifiedAt: new Date() } });
  res.status(201).json({ user: userPublic(u) });
});

users.patch("/:id", validate(updateSchema), async (req, res) => {
  const id = idParam(req);
  if (id === req.user.id && (req.body.isActive === false || (req.body.role && req.body.role !== "ADMIN"))) {
    throw conflict("SELF_LOCKOUT", "You cannot deactivate or demote your own account");
  }
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw notFound("User");
  const u = await prisma.user.update({ where: { id }, data: req.body });
  res.json({ user: userPublic(u) });
});

module.exports = { categories, users };
