// Adds about five months of DEMO complaint history to the development database, so the
// reports page, PDF and charts have something to show (screenshots in report §5.4 and Chapter 7).
// Every complaint is titled "[DEMO]" and every remark starts with "[DEMO]": this is synthetic
// data for demonstration only and must never be reported as real usage.
//
//   node scripts/demo-history.js --yes        (run `npm run db:seed` first)
//
// Fixed random seed, so the same history is created every time. Refuses to run in production,
// on the test database, or twice.
const prisma = require("../src/db");
const config = require("../src/config");
const { nextComplaintCode } = require("../src/services/complaintCode");
const { DEFAULT_DAYS } = require("../src/services/deadlines");

if (config.env === "production" || /campusvoice_test/.test(process.env.DATABASE_URL || "")) {
  console.error("Refusing to add demo data to a production or test database.");
  process.exit(1);
}
if (!process.argv.includes("--yes")) {
  console.error("This adds about 45 [DEMO] complaints to the development database. Run again with --yes.");
  process.exit(1);
}

// Small deterministic generator (mulberry32).
let seed = 20261211;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (xs) => xs[Math.floor(rand() * xs.length)];
const between = (a, b) => a + rand() * (b - a);
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// [category, weight, titles]
const TOPICS = [
  ["Hostel", 9, ["Hot water not available in Block A", "Mess food served cold at dinner", "Room fan making loud noise", "Wi-Fi drops every evening in hostel", "Washroom tap leaking on second floor"]],
  ["Infrastructure", 8, ["Projector flickering in lab 3", "Broken chair in classroom 105", "AC not cooling in seminar hall", "Lift out of order in main building"]],
  ["Academics", 6, ["Timetable clash between two electives", "Attendance not updated for last week", "Lab manual not shared yet"]],
  ["Examinations", 5, ["Hall ticket shows wrong subject code", "Internal marks not visible on portal", "Revaluation result delayed"]],
  ["Library", 4, ["Reference book missing from shelf", "Library closing earlier than notice", "Fine charged after timely return"]],
  ["Transport", 4, ["Bus on route 7 arrives late daily", "No bus pass issued yet"]],
  ["Canteen", 3, ["Water cooler near canteen not working", "Prices changed without notice"]],
  ["Fees", 3, ["Scholarship amount not credited", "Fee receipt not generated"]],
  ["Ragging/Harassment", 1, ["Sensitive complaint example"]],
];
const WEIGHTED = TOPICS.flatMap((t) => Array(t[1]).fill(t));
const RATINGS = [5, 5, 5, 4, 4, 4, 4, 3, 3, 2, 1];

async function main() {
  if (await prisma.complaint.count({ where: { title: { startsWith: "[DEMO] (history)" } } })) {
    console.log("Demo history is already present; nothing added.");
    return;
  }
  const categories = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.name, c]));
  const students = await prisma.user.findMany({ where: { role: "STUDENT", email: { endsWith: "@demo.campusvoice.test" } } });
  const rules = Object.fromEntries((await prisma.slaRule.findMany()).map((r) => [r.priority, r.resolutionDays]));
  if (!students.length || !categories.Hostel) throw new Error("Run `npm run db:seed` first.");

  const now = Date.now();
  let made = 0;
  for (let i = 0; i < 45; i++) {
    const [catName, , titles] = pick(WEIGHTED);
    const cat = categories[catName];
    const createdAt = new Date(now - between(2, 150) * DAY);
    const priority = cat.isSensitive ? "HIGH" : rand() < 0.15 ? "HIGH" : cat.defaultPriority;
    const dueAt = new Date(createdAt.getTime() + (rules[priority] || DEFAULT_DAYS[priority]) * DAY);
    const age = (now - createdAt.getTime()) / DAY;
    const roll = rand();
    // Older complaints are mostly finished; recent ones are still open.
    const status = age > 12 ? (roll < 0.78 ? "RESOLVED" : roll < 0.9 ? "REJECTED" : "WITHDRAWN") : roll < 0.4 ? "RESOLVED" : roll < 0.7 ? "IN_PROGRESS" : "UNDER_REVIEW";
    const assignee = cat.staffId;
    const resolvedAt = status === "RESOLVED" ? new Date(Math.min(createdAt.getTime() + between(4, rules[priority] * 30) * HOUR, now - HOUR)) : null;
    const finishedAt = status === "REJECTED" || status === "WITHDRAWN" ? new Date(createdAt.getTime() + between(10, 60) * HOUR) : null;
    const closedAt = finishedAt || (resolvedAt && now - resolvedAt.getTime() > 7 * DAY ? new Date(resolvedAt.getTime() + 7 * DAY) : null);

    await prisma.$transaction(async (tx) => {
      const code = await nextComplaintCode(tx, createdAt);
      const c = await tx.complaint.create({
        data: {
          code,
          studentId: pick(students).id,
          categoryId: cat.id,
          assignedToId: assignee,
          title: `[DEMO] (history) ${pick(titles)}`,
          description: "[DEMO] Synthetic complaint created by scripts/demo-history.js for demonstrating reports. Not a real complaint.",
          priority,
          isAnonymous: cat.isSensitive,
          status,
          dueAt,
          resolvedAt,
          closedAt,
          createdAt,
        },
      });
      const steps = [{ from: null, to: "SUBMITTED", at: createdAt, by: c.studentId }];
      const reviewAt = new Date(createdAt.getTime() + 60 * 1000);
      steps.push({ from: "SUBMITTED", to: "UNDER_REVIEW", at: reviewAt, by: null, remark: "Assigned automatically" });
      if (["IN_PROGRESS", "RESOLVED"].includes(status)) steps.push({ from: "UNDER_REVIEW", to: "IN_PROGRESS", at: new Date(createdAt.getTime() + 2 * HOUR), by: assignee });
      if (status === "RESOLVED") steps.push({ from: "IN_PROGRESS", to: "RESOLVED", at: resolvedAt, by: assignee, remark: "[DEMO] Problem fixed and checked on site." });
      if (status === "REJECTED") steps.push({ from: "UNDER_REVIEW", to: "REJECTED", at: finishedAt, by: assignee, remark: "[DEMO] Outside the scope of this category; student informed." });
      if (status === "WITHDRAWN") steps.push({ from: "UNDER_REVIEW", to: "WITHDRAWN", at: finishedAt, by: c.studentId, remark: "[DEMO] Solved another way." });
      await tx.statusHistory.createMany({
        data: steps.map((s) => ({ complaintId: c.id, fromStatus: s.from, toStatus: s.to, changedById: s.by, remark: s.remark || null, createdAt: s.at })),
      });
      if (status === "RESOLVED" && rand() < 0.65) {
        await tx.feedback.create({ data: { complaintId: c.id, rating: pick(RATINGS), comment: rand() < 0.4 ? "[DEMO] Sample feedback comment." : null, createdAt: new Date(resolvedAt.getTime() + 3 * HOUR) } });
      }
    });
    made += 1;
  }
  console.log(`Added ${made} [DEMO] complaints spread over the last five months.`);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
