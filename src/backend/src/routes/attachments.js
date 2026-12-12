// Attachment download through the API, with the same access rules as the complaint (FR-7, NFR-6).
const path = require("node:path");
const express = require("express");
const { z } = require("zod");
const config = require("../config");
const { authenticate } = require("../middleware/auth");
const { getAttachment } = require("../services/complaints");
const { notFound } = require("../utils/errors");

const r = express.Router();
r.use(authenticate);

r.get("/:id", async (req, res) => {
  const id = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!id.success) throw notFound("Attachment");
  const a = await getAttachment(req.user, id.data);
  const file = path.join(config.uploadDir, path.basename(a.storedPath)); // basename: no path tricks
  res.set("X-Content-Type-Options", "nosniff");
  res.download(file, a.fileName, { headers: { "Content-Type": a.mimeType } }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: { code: "NOT_FOUND", message: "Attachment file is missing" } });
  });
});

module.exports = r;
