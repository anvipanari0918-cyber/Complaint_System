// Application errors carry an HTTP status and a stable code (design/api.md "Error format").
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const badRequest = (msg, details) => new AppError(400, "VALIDATION_ERROR", msg, details);
const unauthorized = (msg = "Please log in") => new AppError(401, "UNAUTHORIZED", msg);
const forbidden = (msg = "You are not allowed to do this") => new AppError(403, "FORBIDDEN", msg);
// 404 is also used for records the user may not see, so their existence is not revealed (NFR-5).
const notFound = (what = "Resource") => new AppError(404, "NOT_FOUND", `${what} not found`);
const conflict = (code, msg) => new AppError(409, code, msg);
const ruleViolation = (code, msg) => new AppError(422, code, msg);

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict, ruleViolation };
