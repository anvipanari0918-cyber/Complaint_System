// Empties every table of the TEST database (campusvoice_test) and refills the SLA rules.
// Used by the API tests (tests/helpers.js) and the browser tests (src/frontend/e2e).
// Refuses to run against any other database.
//   NODE_ENV=test node scripts/reset-test-db.js
process.env.NODE_ENV = "test";
const prisma = require("../src/db");

function assertTestDb() {
  if (!/\/campusvoice_test(\?|$)/.test(process.env.DATABASE_URL || "")) {
    throw new Error("Refusing to clear a database that is not campusvoice_test (see .env.test)");
  }
}

async function clearTestDb() {
  assertTestDb();
  // Child tables first (foreign keys).
  await prisma.feedback.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.statusHistory.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.complaintCounter.deleteMany();
  await prisma.category.deleteMany();
  await prisma.slaRule.deleteMany();
  await prisma.authToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.slaRule.createMany({
    data: [
      { priority: "HIGH", resolutionDays: 2 },
      { priority: "MEDIUM", resolutionDays: 5 },
      { priority: "LOW", resolutionDays: 7 },
    ],
  });
}

module.exports = { clearTestDb, assertTestDb };

if (require.main === module) {
  clearTestDb()
    .then(() => console.log("Test database cleared."))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
