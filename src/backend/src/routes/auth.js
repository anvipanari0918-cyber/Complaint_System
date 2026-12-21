// Registration with email verification, login, password reset and own profile
// (FR-1, FR-3, FR-4, FR-5, NFR-4).
const express = require("express");
const bcrypt = require("bcryptjs");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { z } = require("zod");
const prisma = require("../db");
const config = require("../config");
const validate = require("../middleware/validate");
const { signToken, authenticate } = require("../middleware/auth");
const { userPublic } = require("../services/users");
const { AppError, badRequest, unauthorized, forbidden } = require("../utils/errors");
const { issueToken, consumeToken } = require("../services/tokens");
const { sendMail } = require("../services/mailer");
const E = require("../services/emails");

const BCRYPT_ROUNDS = 10;
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  rollNo: z.string().trim().min(1).max(30),
  department: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).optional(),
  password,
});
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1),
  password: z.string().min(1),
});
const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    department: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(20).nullable().optional(),
  })
  .strict();
const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
const emailOnlySchema = z.object({ email: z.string().trim().toLowerCase().min(1).max(150) });
const tokenSchema = z.object({ token: z.string().min(1).max(200) });
const resetSchema = z.object({ token: z.string().min(1).max(200), password });

const invalidLink = () => new AppError(400, "INVALID_TOKEN", "This link is invalid or has expired. Ask for a new one.");
const HOUR_MS = 60 * 60 * 1000;

// Sends without failing the request: the answer must not depend on whether mail went out
// (and must not reveal whether an account exists).
async function sendQuietly(to, mail) {
  try {
    await sendMail({ to, ...mail });
  } catch (e) {
    console.error(`[mail] to ${to} failed: ${e.message}`);
  }
}

async function sendVerification(user) {
  const token = await issueToken(user.id, "VERIFY_EMAIL", config.verifyTokenHours * HOUR_MS);
  await sendQuietly(user.email, E.verifyEmail(user, token));
}

// NFR-4: slow down password guessing. Only failed attempts count, and they are counted per
// account and internet address: many students share one campus address, so a per-address count
// alone would let a few typos (or one attacker) lock the whole campus out.
//  - 10 failed attempts for one email from one address in 15 minutes block that email there;
//  - 100 failed attempts from one address in 15 minutes block the address (guessing many accounts).
// Skipped in the main test suites so they can log in freely; tests/login-limit.test.js turns them on.
const TOO_MANY = { error: { code: "TOO_MANY_ATTEMPTS", message: "Too many login attempts; try again in 15 minutes" } };
function makeLoginLimiters({ skip = () => config.env === "test" } = {}) {
  const common = { windowMs: 15 * 60 * 1000, skipSuccessfulRequests: true, standardHeaders: "draft-8", legacyHeaders: false, skip, handler: (_req, res) => res.status(429).json(TOO_MANY) };
  const emailKey = (req) => String(req.body?.email || "").trim().toLowerCase().slice(0, 150);
  return [
    rateLimit({ ...common, limit: 100 }),
    rateLimit({ ...common, limit: 10, keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${emailKey(req)}` }),
  ];
}
const loginLimiters = makeLoginLimiters();

// Limits requests that send email (resend verification, forgot password): 5 per 15 minutes.
const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => config.env === "test",
  handler: (_req, res) => res.status(429).json({ error: { code: "TOO_MANY_ATTEMPTS", message: "Too many requests; try again in 15 minutes" } }),
});

const auth = express.Router();

auth.post("/register", validate(registerSchema), async (req, res) => {
  const b = req.body;
  if (config.allowedEmailDomain && !b.email.endsWith("@" + config.allowedEmailDomain)) {
    throw badRequest(`Use your college email (@${config.allowedEmailDomain})`, [{ field: "email", message: "Not a college email" }]);
  }
  const user = await prisma.user.create({
    data: {
      name: b.name,
      email: b.email,
      rollNo: b.rollNo,
      department: b.department,
      phone: b.phone || null,
      role: "STUDENT", // FR-2: staff and admin accounts are created by an admin only
      passwordHash: await bcrypt.hash(b.password, BCRYPT_ROUNDS),
      emailVerifiedAt: config.requireEmailVerification ? null : new Date(),
    },
  });
  if (config.requireEmailVerification) {
    await sendVerification(user);
    return res.status(201).json({ user: userPublic(user), verificationRequired: true });
  }
  res.status(201).json({ user: userPublic(user), verificationRequired: false, token: signToken(user) });
});

// FR-1: the link in the verification email lands on the frontend, which posts the token here.
// A verified user is logged in straight away.
auth.post("/verify-email", validate(tokenSchema), async (req, res) => {
  const user = await consumeToken(req.body.token, "VERIFY_EMAIL");
  if (!user) throw invalidLink();
  const verified = await prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: user.emailVerifiedAt || new Date() } });
  res.json({ token: signToken(verified), user: userPublic(verified) });
});

// Same answer whether or not the account exists or is already verified.
auth.post("/resend-verification", emailLimiter, validate(emailOnlySchema), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (user && user.isActive && !user.emailVerifiedAt) await sendVerification(user);
  res.status(202).json({ message: "If that account is waiting for confirmation, a new link has been sent." });
});

// FR-4: same answer whether or not the account exists.
auth.post("/forgot-password", emailLimiter, validate(emailOnlySchema), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (user && user.isActive) {
    const token = await issueToken(user.id, "RESET_PASSWORD", config.resetTokenMinutes * 60 * 1000);
    await sendQuietly(user.email, E.resetPassword(user, token));
  }
  res.status(202).json({ message: "If an account uses that email, a reset link has been sent." });
});

auth.post("/reset-password", validate(resetSchema), async (req, res) => {
  const user = await consumeToken(req.body.token, "RESET_PASSWORD");
  if (!user) throw invalidLink();
  await prisma.user.update({
    where: { id: user.id },
    // The link proves the user owns the address, so it also counts as verification.
    // tokenVersion + 1 signs out every open session (NFR-4).
    data: {
      passwordHash: await bcrypt.hash(req.body.password, BCRYPT_ROUNDS),
      emailVerifiedAt: user.emailVerifiedAt || new Date(),
      tokenVersion: { increment: 1 },
    },
  });
  res.status(204).end();
});

auth.post("/login", ...loginLimiters, validate(loginSchema), async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  // Same message for unknown email and wrong password, so accounts cannot be discovered.
  const ok = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!ok) throw unauthorized("Email or password is incorrect");
  if (!user.isActive) throw forbidden("This account has been deactivated; contact the administrator");
  // The staff role was removed (2026-12-21): old staff accounts cannot log in any more.
  if (user.role === "STAFF") throw forbidden("Staff accounts are no longer used; contact the grievance cell");
  if (config.requireEmailVerification && !user.emailVerifiedAt) {
    throw new AppError(403, "EMAIL_NOT_VERIFIED", "Confirm your email before logging in. Check your inbox for the link.");
  }
  res.json({ token: signToken(user), user: userPublic(user) });
});

const me = express.Router();
me.use(authenticate);

me.get("/", (req, res) => res.json({ user: userPublic(req.user) }));

me.patch("/", validate(profileSchema), async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: req.body });
  res.json({ user: userPublic(user) });
});

me.patch("/password", validate(passwordSchema), async (req, res) => {
  if (!(await bcrypt.compare(req.body.currentPassword, req.user.passwordHash))) {
    throw badRequest("Current password is incorrect", [{ field: "currentPassword", message: "Incorrect" }]);
  }
  // Other sessions are signed out; this one gets a fresh token so the user stays logged in here (NFR-4).
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: await bcrypt.hash(req.body.newPassword, BCRYPT_ROUNDS), tokenVersion: { increment: 1 } },
  });
  res.json({ token: signToken(user) });
});

module.exports = { auth, me, BCRYPT_ROUNDS, password, makeLoginLimiters };
