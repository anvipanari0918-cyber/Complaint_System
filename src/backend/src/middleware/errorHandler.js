// Turns every error into the JSON error format of design/api.md.
const multer = require("multer");
const { AppError } = require("../utils/errors");
const { removeFiles } = require("./upload");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (req.files) removeFiles(req.files); // never keep files from a failed request

  if (err instanceof multer.MulterError) {
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    const tooMany = err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE";
    const status = tooBig ? 413 : 400;
    const code = tooBig ? "FILE_TOO_LARGE" : tooMany ? "TOO_MANY_FILES" : "UPLOAD_ERROR";
    const message = tooBig ? "Each file must be 5 MB or smaller" : tooMany ? "You can attach up to 3 files" : err.message;
    return res.status(status).json({ error: { code, message } });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { code: "INVALID_JSON", message: "Request body is not valid JSON" } });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ error: { code: "ALREADY_EXISTS", message: "A record with these details already exists" } });
  }
  console.error(err);
  res.status(500).json({ error: { code: "SERVER_ERROR", message: "Something went wrong" } });
}

module.exports = errorHandler;
