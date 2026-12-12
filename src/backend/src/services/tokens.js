// One-time tokens for email verification (FR-1) and password reset (FR-4).
// Only a SHA-256 hash is stored, so a database leak does not expose working links.
// Issuing a new token cancels the user's earlier unused tokens of the same type.
const crypto = require("node:crypto");
const prisma = require("../db");

const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

async function issueToken(userId, type, ttlMs) {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = new Date();
  await prisma.$transaction([
    prisma.authToken.updateMany({ where: { userId, type, usedAt: null }, data: { usedAt: now } }),
    prisma.authToken.create({ data: { userId, type, tokenHash: hash(token), expiresAt: new Date(now.getTime() + ttlMs) } }),
  ]);
  return token;
}

// Returns the token's user and marks the token used, or null if it is unknown, used or expired.
async function consumeToken(token, type) {
  if (typeof token !== "string" || token.length < 20) return null;
  const row = await prisma.authToken.findFirst({ where: { tokenHash: hash(token), type }, include: { user: true } });
  if (!row || row.usedAt || row.expiresAt < new Date() || !row.user.isActive) return null;
  const { count } = await prisma.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  return count ? row.user : null;
}

module.exports = { issueToken, consumeToken };
