// Central configuration, read once from environment variables.
const path = require("node:path");
require("dotenv").config({ path: process.env.NODE_ENV === "test" ? ".env.test" : ".env", quiet: true });

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(","),
  uploadDir: path.resolve(process.env.UPLOAD_DIR || "./uploads"),
  allowedEmailDomain: (process.env.ALLOWED_EMAIL_DOMAIN || "").trim().toLowerCase(),
  requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION === "true",
  // Links in emails point here (the frontend).
  // Folder with the built web app (src/frontend/dist); when set, the API server also serves it (Phase 7).
  staticDir: process.env.STATIC_DIR ? path.resolve(process.env.STATIC_DIR) : "",
  appUrl: (process.env.APP_URL || "http://localhost:5173").replace(/\/$/, ""),
  // Email (Phase 6). With SMTP_URL set, mail is sent through that server; otherwise it is
  // written to MAIL_DIR as files so it can be read during development. Tests keep it in memory.
  smtpUrl: process.env.SMTP_URL || "",
  mailTransport: process.env.MAIL_TRANSPORT || (process.env.SMTP_URL ? "smtp" : process.env.NODE_ENV === "test" ? "memory" : "file"),
  mailFrom: process.env.MAIL_FROM || "CampusVoice <no-reply@campusvoice.local>",
  mailDir: path.resolve(process.env.MAIL_DIR || "./tmp-mail"),
  // Scheduled jobs (FR-28, FR-29, BR-7). Off in tests; the tests call the jobs directly.
  jobsEnabled: process.env.JOBS_ENABLED ? process.env.JOBS_ENABLED === "true" : process.env.NODE_ENV !== "test",
  jobTimezone: process.env.JOB_TIMEZONE || "Asia/Kolkata",
  // Business rules (report Chapter 3)
  maxAttachments: 3, // FR-7
  maxAttachmentBytes: 5 * 1024 * 1024, // FR-7
  minRemarkLength: 20, // BR-6
  reopenWindowDays: 7, // FR-15, BR-7
  closeAfterDays: 7, // BR-7
  verifyTokenHours: 48, // FR-1
  resetTokenMinutes: 60, // FR-4
};

if (config.env === "production" && config.jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production");
}

module.exports = config;
