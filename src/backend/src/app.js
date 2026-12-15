// Express application: middleware, routes and error handling. server.js starts it.
const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");
const config = require("./config");
const { auth, me } = require("./routes/auth");
const complaints = require("./routes/complaints");
const attachments = require("./routes/attachments");
const notifications = require("./routes/notifications");
const { categories, users } = require("./routes/admin");
const { reports, stats, slaRules } = require("./routes/reports");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // correct client IP for rate limiting behind one proxy
app.use(helmet());
// gzip for API answers and the web app: the JavaScript bundle shrinks to about a third, which keeps
// pages under 3 s on a slow phone connection (NFR-3, report §6.6).
app.use(compression());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "100kb" }));

const api = express.Router();
api.get("/health", (_req, res) => res.json({ status: "ok" }));
api.use("/auth", auth);
api.use("/me", me);
api.use("/complaints", complaints);
api.use("/attachments", attachments);
api.use("/notifications", notifications);
api.use("/categories", categories);
api.use("/users", users);
api.use("/reports", reports);
api.use("/stats", stats);
api.use("/sla-rules", slaRules);
app.use("/api/v1", api);

// Production (Phase 7): one server for the API and the built web app (src/frontend/dist).
// Unknown paths outside /api get index.html so the React router can show the page.
if (config.staticDir && fs.existsSync(path.join(config.staticDir, "index.html"))) {
  app.use(
    express.static(config.staticDir, {
      index: false,
      setHeaders: (res, file) => {
        // Vite gives built files a content hash, so they can be cached for a year; index.html never.
        res.setHeader("Cache-Control", file.includes(`${path.sep}assets${path.sep}`) ? "public, max-age=31536000, immutable" : "no-cache");
      },
    }),
  );
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(config.staticDir, "index.html"));
  });
}

app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "No such endpoint" } }));
app.use(errorHandler);

module.exports = app;
