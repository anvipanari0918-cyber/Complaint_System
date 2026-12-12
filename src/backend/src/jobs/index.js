// Scheduled jobs (report §4.8, design/api.md). Times are in JOB_TIMEZONE (default Asia/Kolkata).
const cron = require("node-cron");
const config = require("../config");
const { escalateOverdue } = require("./escalation");
const { closeResolved } = require("./autoClose");
const { remindDueSoon } = require("./reminders");
const { sendPendingEmails } = require("./emails");

const JOBS = {
  escalation: { schedule: "0 6 * * *", run: () => escalateOverdue(), catchUp: true }, // FR-28
  "auto-close": { schedule: "15 6 * * *", run: () => closeResolved(), catchUp: true }, // BR-7
  reminders: { schedule: "0 9 * * *", run: () => remindDueSoon() }, // FR-29
  emails: { schedule: "* * * * *", run: () => sendPendingEmails() }, // FR-26, FR-27
};

async function runJob(name, logger = console) {
  const job = JOBS[name];
  if (!job) throw new Error(`Unknown job "${name}". Jobs: ${Object.keys(JOBS).join(", ")}`);
  try {
    const result = await job.run();
    if (Object.values(result).some(Boolean)) logger.log(`[job] ${name}`, JSON.stringify(result));
    return result;
  } catch (e) {
    logger.error(`[job] ${name} failed: ${e.message}`);
    return null;
  }
}

// Escalation and auto-close also run once at start-up, so a server that was down at 06:00
// does not wait a whole day. Both are safe to repeat.
function startScheduler(logger = console) {
  const tasks = Object.entries(JOBS).map(([name, job]) =>
    cron.schedule(job.schedule, () => runJob(name, logger), { timezone: config.jobTimezone, name, noOverlap: true }),
  );
  for (const [name, job] of Object.entries(JOBS)) if (job.catchUp) runJob(name, logger);
  return () => tasks.forEach((t) => t.stop());
}

module.exports = { JOBS, runJob, startScheduler };
