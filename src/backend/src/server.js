// Starts the API server: npm start (or npm run dev for auto-restart).
const app = require("./app");
const config = require("./config");
const prisma = require("./db");
const { startScheduler } = require("./jobs");

const server = app.listen(config.port, () => {
  console.log(`CampusVoice API listening on http://localhost:${config.port}/api/v1`);
});

// Daily escalation, auto-close and reminders, and email delivery (Phase 6).
const stopJobs = config.jobsEnabled ? startScheduler() : () => {};

async function shutdown() {
  stopJobs();
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
