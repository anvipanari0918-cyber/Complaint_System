// Runs one scheduled job now, e.g. for a demonstration:
//   node scripts/run-job.js escalation | auto-close | reminders | emails
const { JOBS, runJob } = require("../src/jobs");
const prisma = require("../src/db");

const name = process.argv[2];
if (!JOBS[name]) {
  console.error(`Usage: node scripts/run-job.js <${Object.keys(JOBS).join("|")}>`);
  process.exit(1);
}
runJob(name)
  .then((r) => console.log(r ? `${name}: ${JSON.stringify(r)}` : `${name}: failed`))
  .finally(() => prisma.$disconnect());
