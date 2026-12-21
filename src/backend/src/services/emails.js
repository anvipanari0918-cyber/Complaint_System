// Email wording. Messages about a complaint name it by code and title only, never the
// student, so they are safe for the grievance cell on anonymous complaints (BR-5).
const config = require("../config");

const escape = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// Plain, readable layout that works in every mail client: no images, one link.
function layout({ heading, lines, link, linkText }) {
  const text = [heading, "", ...lines, "", link ? `${linkText}: ${link}` : "", "", "CampusVoice · Complaint & grievance tracking"].join("\n");
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#D9EEF4;font-family:Arial,Helvetica,sans-serif;color:#172B46">
<p style="max-width:520px;margin:0 auto;background:#172B46;color:#F7FAF8;border-radius:16px 16px 0 0;padding:14px 28px;font-family:Georgia,serif;font-size:18px">CampusVoice</p>
<div style="max-width:520px;margin:0 auto;background:#F7FAF8;border:1px solid #D3DDE3;border-top:0;border-radius:0 0 16px 16px;padding:28px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;font-weight:normal">${escape(heading)}</h1>
${lines.map((l) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.5">${escape(l)}</p>`).join("\n")}
${link ? `<p style="margin:20px 0 0"><a href="${escape(link)}" style="display:inline-block;background:#FFB17A;color:#172B46;text-decoration:none;padding:11px 22px;border-radius:999px;font-weight:bold">${escape(linkText)}</a></p>` : ""}
</div></body></html>`;
  return { text, html };
}

const complaintLink = (code) => `${config.appUrl}/app/complaints/${encodeURIComponent(code)}`;

// One email per in-app notification (FR-26, FR-27). `n` includes its complaint.
function forNotification(n) {
  const code = n.complaint?.code;
  const title = n.complaint?.title;
  // Messages already name the complaint code, and some include the title too.
  const lines = title && !n.message.includes(title) ? [`Complaint: ${title}`] : [];
  return { subject: n.message.slice(0, 150), ...layout({ heading: n.message, lines, link: code ? complaintLink(code) : config.appUrl, linkText: code ? "Open the complaint" : "Open CampusVoice" }) };
}

function verifyEmail(user, token) {
  const link = `${config.appUrl}/verify-email?token=${encodeURIComponent(token)}`;
  return {
    subject: "Confirm your CampusVoice account",
    ...layout({
      heading: `Welcome, ${user.name}`,
      lines: [`Confirm your email address to start using CampusVoice. The link works for ${config.verifyTokenHours} hours.`, "If you did not create this account, ignore this email."],
      link,
      linkText: "Confirm my email",
    }),
  };
}

function resetPassword(user, token) {
  const link = `${config.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  return {
    subject: "Reset your CampusVoice password",
    ...layout({
      heading: "Reset your password",
      lines: [`Someone asked to reset the password for ${user.email}. The link works for ${config.resetTokenMinutes} minutes and only once.`, "If it was not you, ignore this email; your password stays the same."],
      link,
      linkText: "Choose a new password",
    }),
  };
}

module.exports = { forNotification, verifyEmail, resetPassword, complaintLink };
