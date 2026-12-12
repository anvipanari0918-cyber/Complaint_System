// Seed data for development and demos: npm run db:seed
// Categories and SLA rules are real configuration (report §3.4, BR-3, BR-4).
// The users and complaints are DEMO data for trying the app; they are not real people or real complaints.
const bcrypt = require("bcryptjs");
const prisma = require("../src/db");
const svc = require("../src/services/complaints");

const PASSWORD = process.env.SEED_PASSWORD || "Demo@12345";
const DOMAIN = "demo.campusvoice.test"; // reserved .test domain: these addresses never receive mail

const SLA = [
  { priority: "HIGH", resolutionDays: 2 },
  { priority: "MEDIUM", resolutionDays: 5 },
  { priority: "LOW", resolutionDays: 7 },
];

const STAFF = [
  { key: "academic", name: "Demo Academic Coordinator", department: "Academic Office" },
  { key: "warden", name: "Demo Hostel Warden", department: "Hostel" },
  { key: "estate", name: "Demo Estate Officer", department: "Maintenance" },
  { key: "librarian", name: "Demo Librarian", department: "Library" },
  { key: "transport", name: "Demo Transport Officer", department: "Transport" },
  { key: "exam", name: "Demo Exam Controller", department: "Examination Cell" },
  { key: "accounts", name: "Demo Accounts Officer", department: "Accounts" },
];

// staff: key from STAFF, "admin" for the grievance cell, or null for manual assignment.
const CATEGORIES = [
  { name: "Academics", description: "Teaching, timetable, attendance, syllabus", defaultPriority: "MEDIUM", staff: "academic" },
  { name: "Hostel", description: "Rooms, mess, water, electricity in hostels", defaultPriority: "MEDIUM", staff: "warden" },
  { name: "Infrastructure", description: "Classrooms, labs, furniture, Wi-Fi, washrooms", defaultPriority: "MEDIUM", staff: "estate" },
  { name: "Library", description: "Books, timings, library systems", defaultPriority: "LOW", staff: "librarian" },
  { name: "Canteen", description: "Food quality, hygiene, prices", defaultPriority: "LOW", staff: "estate" },
  { name: "Transport", description: "College buses, routes, timings", defaultPriority: "MEDIUM", staff: "transport" },
  { name: "Ragging/Harassment", description: "Ragging, harassment, bullying. Goes straight to the grievance cell.", defaultPriority: "HIGH", isSensitive: true, staff: "admin" },
  { name: "Examinations", description: "Exam schedule, results, revaluation, hall tickets", defaultPriority: "MEDIUM", staff: "exam" },
  { name: "Fees", description: "Fee payment, receipts, scholarships, refunds", defaultPriority: "MEDIUM", staff: "accounts" },
  { name: "Other", description: "Anything that does not fit another category", defaultPriority: "LOW", staff: null },
];

async function upsertUser(data, hash) {
  return prisma.user.upsert({
    where: { email: data.email },
    update: {},
    create: { ...data, passwordHash: hash, emailVerifiedAt: new Date() },
  });
}

async function main() {
  const hash = await bcrypt.hash(PASSWORD, 10);

  for (const rule of SLA) {
    await prisma.slaRule.upsert({ where: { priority: rule.priority }, update: {}, create: rule });
  }

  const admin = await upsertUser({ name: "Demo Grievance Cell Admin", email: `admin@${DOMAIN}`, role: "ADMIN", department: "Grievance Cell" }, hash);
  const staff = { admin };
  for (const s of STAFF) {
    staff[s.key] = await upsertUser({ name: s.name, email: `${s.key}@${DOMAIN}`, role: "STAFF", department: s.department }, hash);
  }

  const categories = {};
  for (const c of CATEGORIES) {
    const { staff: key, ...rest } = c;
    categories[c.name] = await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: { ...rest, staffId: key ? staff[key].id : null },
    });
  }

  const students = [];
  for (let i = 1; i <= 3; i++) {
    students.push(
      await upsertUser(
        { name: `Demo Student ${i}`, email: `student${i}@${DOMAIN}`, role: "STUDENT", rollNo: `DEMO-${String(i).padStart(3, "0")}`, department: "Computer Science and Engineering" },
        hash
      )
    );
  }

  // A few demo complaints, created through the same service the API uses, so all rules apply.
  if ((await prisma.complaint.count()) === 0) {
    const demo = [
      [0, "Hostel", { title: "[DEMO] No water in Block B since morning", description: "Demo complaint for testing: the taps on the second floor of Block B have had no water since 7 am." }],
      [0, "Library", { title: "[DEMO] Library closes before the posted time", description: "Demo complaint for testing: the library has been closing at 5 pm although the notice says 8 pm." }],
      [1, "Infrastructure", { title: "[DEMO] Projector in room 204 not working", description: "Demo complaint for testing: the projector in room 204 does not turn on, so slides cannot be shown." }],
      [2, "Ragging/Harassment", { title: "[DEMO] Sensitive complaint example", description: "Demo complaint for testing the anonymous, high-priority route to the grievance cell.", isAnonymous: true }],
      [2, "Other", { title: "[DEMO] Notice board not updated", description: "Demo complaint for testing manual assignment: the department notice board still shows last month's notices." }],
    ];
    for (const [s, cat, fields] of demo) {
      await svc.createComplaint(students[s], { categoryId: categories[cat].id, isAnonymous: false, urgent: false, ...fields });
    }
  }

  console.log(`Seeded ${CATEGORIES.length} categories, ${STAFF.length + 1} staff/admin and 3 demo students.`);
  console.log(`Demo logins: admin@${DOMAIN}, warden@${DOMAIN}, student1@${DOMAIN} ... (password from SEED_PASSWORD)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
