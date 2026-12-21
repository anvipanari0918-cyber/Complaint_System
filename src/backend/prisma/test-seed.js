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

// Grievance cell members besides the main admin. All are admins: there is no staff role
// (removed 2026-12-21). The "warden" key is kept so the browser tests read naturally.
const MEMBERS = [{ key: "warden", name: "Test Grievance Cell Member (Hostel)", department: "Grievance Cell" }];
// Which member owns which category in the tests: Hostel goes to the second member, Other is
// assigned by hand, everything else to the main admin.
const OWNER = { Hostel: "warden", Other: null };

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
  const members = { admin };
  for (const m of MEMBERS) {
    members[m.key] = await upsertUser({ name: m.name, email: `${m.key}@${DOMAIN}`, role: "ADMIN", department: m.department }, hash);
  }

  const categories = {};
  for (const c of CATEGORIES) {
    const { owner, ...rest } = c;
    const key = c.name in OWNER ? OWNER[c.name] : owner;
    categories[c.name] = await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: { ...rest, staffId: key ? members[key].id : null },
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

  console.log(`Seeded ${CATEGORIES.length} categories, ${MEMBERS.length + 1} grievance cell admins and 3 test students.`);
  console.log(`Test logins: admin@${DOMAIN}, warden@${DOMAIN}, student1@${DOMAIN} ... (password Test@12345)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
