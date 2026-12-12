// File uploads for complaint attachments (FR-7, NFR-6).
// Files get random names, are stored outside any public folder, and their real type is
// checked from the first bytes, not from the name or the browser-declared type.
const fs = require("node:fs");
const crypto = require("node:crypto");
const multer = require("multer");
const config = require("../config");
const { AppError } = require("../utils/errors");

const TYPES = {
  "image/jpeg": { ext: ".jpg", label: "JPG", magic: [0xff, 0xd8, 0xff] },
  "image/png": { ext: ".png", label: "PNG", magic: [0x89, 0x50, 0x4e, 0x47] },
  "application/pdf": { ext: ".pdf", label: "PDF", magic: [0x25, 0x50, 0x44, 0x46] },
};

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: config.uploadDir,
  filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString("hex") + (TYPES[file.mimetype]?.ext || "")),
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxAttachmentBytes, files: config.maxAttachments },
  fileFilter: (_req, file, cb) => {
    if (TYPES[file.mimetype]) return cb(null, true);
    cb(new AppError(400, "UNSUPPORTED_FILE_TYPE", "Only JPG, PNG and PDF files are allowed"));
  },
});

function removeFiles(files = []) {
  for (const f of files) fs.rm(f.path, { force: true }, () => {});
}

// Runs after multer: rejects files whose content does not match their declared type.
function checkMagicBytes(req, _res, next) {
  const files = req.files || [];
  for (const f of files) {
    const { magic } = TYPES[f.mimetype];
    const fd = fs.openSync(f.path, "r");
    const head = Buffer.alloc(magic.length);
    fs.readSync(fd, head, 0, magic.length, 0);
    fs.closeSync(fd);
    if (!magic.every((b, i) => head[i] === b)) {
      removeFiles(files);
      throw new AppError(400, "UNSUPPORTED_FILE_TYPE", `${f.originalname} is not a valid ${TYPES[f.mimetype].label} file`);
    }
  }
  next();
}

module.exports = { upload, checkMagicBytes, removeFiles };
