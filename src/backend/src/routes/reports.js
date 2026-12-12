// Reports (FR-30 to FR-32), own statistics (FR-33) and deadline rules (FR-24, BR-3).
const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const validate = require("../middleware/validate");
const { authenticate, requireRole } = require("../middleware/auth");
const R = require("../services/reports");
const { renderSummaryPdf } = require("../services/reportPdf");
const { DEFAULT_DAYS } = require("../services/deadlines");

// `to` is a date; it includes the whole day.
const filterSchema = z
  .object({
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    categoryId: z.coerce.number().int().positive().optional(),
  })
  .transform((f) => ({ ...f, ...(f.to && { to: new Date(f.to.getTime() + 24 * 60 * 60 * 1000 - 1) }) }))
  .refine((f) => !f.from || !f.to || f.from <= f.to, { message: "The start date must be before the end date", path: ["from"] });

const fileDate = () => new Date().toISOString().slice(0, 10);

const reports = express.Router();
reports.use(authenticate, requireRole("ADMIN"));

reports.get("/summary", validate(filterSchema, "query"), async (req, res) => {
  res.json(await R.summary(req.validQuery));
});

reports.get("/export.csv", validate(filterSchema, "query"), async (req, res) => {
  const csv = await R.complaintsCsv(req.validQuery);
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", `attachment; filename="campusvoice-complaints-${fileDate()}.csv"`);
  res.send(csv);
});

reports.get("/export.pdf", validate(filterSchema, "query"), async (req, res) => {
  const data = await R.summary(req.validQuery);
  const category = req.validQuery.categoryId ? await prisma.category.findUnique({ where: { id: req.validQuery.categoryId } }) : null;
  res.set("Content-Type", "application/pdf");
  res.set("Content-Disposition", `attachment; filename="campusvoice-report-${fileDate()}.pdf"`);
  renderSummaryPdf(data, { categoryName: category?.name }).pipe(res);
});

const stats = express.Router();
stats.use(authenticate, requireRole("STAFF", "ADMIN"));
stats.get("/me", async (req, res) => res.json(await R.staffStats(req.user)));

// FR-24: deadlines per priority. New deadlines apply to complaints submitted afterwards.
const days = z.number().int().min(1, "At least 1 day").max(60, "At most 60 days");
const slaSchema = z
  .object({ HIGH: days, MEDIUM: days, LOW: days })
  .strict()
  .refine((d) => d.HIGH <= d.MEDIUM && d.MEDIUM <= d.LOW, { message: "High must be no longer than Medium, and Medium no longer than Low", path: ["MEDIUM"] });

async function currentRules() {
  const rows = await prisma.slaRule.findMany();
  const out = { ...DEFAULT_DAYS };
  for (const r of rows) out[r.priority] = r.resolutionDays;
  return out;
}

const slaRules = express.Router();
slaRules.use(authenticate, requireRole("ADMIN"));
slaRules.get("/", async (_req, res) => res.json({ rules: await currentRules() }));
slaRules.put("/", validate(slaSchema), async (req, res) => {
  await prisma.$transaction(
    Object.entries(req.body).map(([priority, resolutionDays]) =>
      prisma.slaRule.upsert({ where: { priority }, create: { priority, resolutionDays }, update: { resolutionDays } }),
    ),
  );
  res.json({ rules: await currentRules() });
});

module.exports = { reports, stats, slaRules };
