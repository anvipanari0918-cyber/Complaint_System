// First-time setup of a live (production) database, with no demo data:
//   ADMIN_EMAIL=... ADMIN_NAME="..." ADMIN_PASSWORD=... node scripts/setup-production.js
// Creates the deadlines (BR-3) and complaint categories (BR-4) if they are missing, and the first
// grievance-cell admin if there is no admin yet. Safe to run again: it never changes existing rows.
// Categories marked owner "admin" that have nobody responsible yet go to the first admin, so new
// complaints reach the grievance cell at once (FR-21); the admin can change this in the app (FR-23).
const bcrypt = require("bcryptjs");
const prisma = require("../src/db");
const { BCRYPT_ROUNDS, password } = require("../src/routes/auth");
const { SLA, CATEGORIES } = require("../prisma/config-data");

async function main() {
  for (const rule of SLA) {
    await prisma.slaRule.upsert({ where: { priority: rule.priority }, update: {}, create: rule });
  }
  const sendToAdmin = [];
  for (const { owner, ...c } of CATEGORIES) {
    const cat = await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
    if (owner === "admin" && !cat.staffId) sendToAdmin.push(cat.id);
  }
  console.log(`Deadlines: ${SLA.length}, categories: ${CATEGORIES.length} (existing ones left unchanged).`);

  let admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (admin) {
    console.log(`An admin already exists (${admin.email}); no admin created.`);
  } else {
    const { ADMIN_EMAIL: email, ADMIN_NAME: name = "Grievance Cell", ADMIN_PASSWORD: pw } = process.env;
    if (!email || !pw) throw new Error("No admin yet: set ADMIN_EMAIL and ADMIN_PASSWORD (and optionally ADMIN_NAME)");
    const check = password.safeParse(pw);
    if (!check.success) throw new Error(`ADMIN_PASSWORD: ${check.error.issues[0].message}`);
    admin = await prisma.user.create({
      data: { name, email: email.trim().toLowerCase(), role: "ADMIN", department: "Grievance Cell", passwordHash: await bcrypt.hash(pw, BCRYPT_ROUNDS), emailVerifiedAt: new Date() },
    });
    console.log(`Admin created: ${admin.email}. Log in with Admin Login; add more grievance cell members under People.`);
  }
  if (sendToAdmin.length) await prisma.category.updateMany({ where: { id: { in: sendToAdmin } }, data: { staffId: admin.id } });
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
