// JWT authentication and role checks (FR-3, NFR-4, NFR-5).
const jwt = require("jsonwebtoken");
const config = require("../config");
const prisma = require("../db");
const { unauthorized, forbidden } = require("../utils/errors");

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, ver: user.tokenVersion ?? 0 }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    algorithm: "HS256",
  });
}

// Verifies the Bearer token and loads the current user (so deactivated users are blocked at once).
async function authenticate(req, _res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw unauthorized();
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw unauthorized("Session expired or invalid; please log in again");
  }
  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
  if (!user || !user.isActive || user.role === "STAFF") throw unauthorized("Account not found or deactivated"); // staff role removed 2026-12-21
  // A password change raises tokenVersion, so sessions signed before it are refused (NFR-4).
  if ((payload.ver ?? 0) !== user.tokenVersion) throw unauthorized("Session expired or invalid; please log in again");
  req.user = user;
  next();
}

const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) throw forbidden();
  next();
};

module.exports = { signToken, authenticate, requireRole };
