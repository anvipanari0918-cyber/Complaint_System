// Sends email (FR-1, FR-4, FR-26, FR-27).
// MAIL_TRANSPORT: "smtp" (SMTP_URL), "file" (one JSON file per email in MAIL_DIR, for development
// and browser tests) or "memory" (kept in `outbox`, for API tests).
const fs = require("node:fs");
const path = require("node:path");
const nodemailer = require("nodemailer");
const config = require("../config");

const outbox = []; // memory transport only

let transport;
function getTransport() {
  if (transport) return transport;
  if (config.mailTransport === "smtp") {
    if (!config.smtpUrl) throw new Error("MAIL_TRANSPORT=smtp needs SMTP_URL");
    transport = nodemailer.createTransport(config.smtpUrl);
  } else {
    transport = nodemailer.createTransport({ jsonTransport: true });
  }
  return transport;
}

async function sendMail({ to, subject, text, html }) {
  const message = { from: config.mailFrom, to, subject, text, html };
  const info = await getTransport().sendMail(message);
  if (config.mailTransport === "memory") {
    outbox.push({ to, subject, text, html, sentAt: new Date() });
  } else if (config.mailTransport === "file") {
    fs.mkdirSync(config.mailDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeTo = String(to).replace(/[^a-z0-9@._-]/gi, "_");
    fs.writeFileSync(path.join(config.mailDir, `${stamp}-${safeTo}.json`), JSON.stringify({ to, subject, text, html }, null, 2));
  }
  return info;
}

module.exports = { sendMail, outbox };
