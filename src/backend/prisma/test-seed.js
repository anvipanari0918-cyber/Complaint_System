// Test fixtures for the automated browser tests ONLY: run by src/frontend/e2e/global-setup.js
// against the test database (campusvoice_test). They are not real people or real complaints,
// and the script refuses any other database, so they never reach a live or development site.
// Categories and SLA rules are real configuration (report §3.4, BR-3, BR-4).
const bcrypt = require("bcryptjs");
const prisma = require("../src/db");
const svc = require("../src/services/complaints");
const { SLA, CATEGORIES } = require("./config-data");

if (!/\/campusvoice_test(\?|$)/.test(process.env.DATABASE_URL || "")) {
  throw new Error("Refusing to add test fixtures to a database that is not campusvoice_test");
}

const PASSWORD = "Test@12345";
const DOMAIN = "test.campusvoice.test"; // reserved .test domain: these addresses never receive mail

const STAFF = [
  { key: "academic", name: "Test Academic Coordinator", department: "Academic Office" },
  { key: "warden", name: "Test Hostel Warden", department: "Hostel" },
  { key: "estate", name: "Test Estate Officer", department: "Maintenance" },
  { key: "librarian", name: "Test Librarian", department: "Library" },
  { key: "transport", name: "Test Transport Officer", department: "Transport" },
  { key: "exam", name: "Test Exam Controller", department: "Examination Cell" },
  { key: "accounts", name: "Test Accounts Officer", department: "Accounts" },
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

  const admin = await upsertUser({ name: "Test Grievance Cell Admin", email: `admin@${DOMAIN}`, role: "ADMIN", department: "Grievance Cell" }, hash);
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
        { name: `Test Student ${i}`, email: `student${i}@${DOMAIN}`, role: "STUDENT", rollNo: `TEST-${String(i).padStart(3, "0")}`, department: "Computer Science and Engineering" },
        hash
      )
    );
  }

  // A few test complaints, created through the same service the API uses, so all rules apply.
  if ((await prisma.complaint.count()) === 0) {
    const fixtures = [
      [0, "Hostel", { title: "[TEST] No water in Block B since morning", description: "Test fixture: the taps on the second floor of Block B have had no water since 7 am." }],
      [0, "Library", { title: "[TEST] Library closes before the posted time", description: "Test fixture: the library has been closing at 5 pm although the notice says 8 pm." }],
      [1, "Infrastructure", { title: "[TEST] Projector in room 204 not working", description: "Test fixture: the projector in room 204 does not turn on, so slides cannot be shown." }],
      [2, "Ragging/Harassment", { title: "[TEST] Sensitive complaint example", description: "Test fixture the anonymous, high-priority route to the grievance cell.", isAnonymous: true }],
      [2, "Other", { title: "[TEST] Notice board not updated", description: "Test fixture manual assignment: the department notice board still shows last month's notices." }],
    ];
    for (const [s, cat, fields] of fixtures) {
      await svc.createComplaint(students[s], { categoryId: categories[cat].id, isAnonymous: false, urgent: false, ...fields });
    }
  }

  console.log(`Seeded ${CATEGORIES.length} categories, ${STAFF.length + 1} staff/admin and 3 test students.`);
  console.log(`Test logins: admin@${DOMAIN}, warden@${DOMAIN}, student1@${DOMAIN} ... (password Test@12345)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
