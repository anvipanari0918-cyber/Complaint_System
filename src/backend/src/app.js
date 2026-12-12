// Express application: middleware, routes and error handling. server.js starts it.
const express = require("express");
const helmet = require("helmet");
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

app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "No such endpoint" } }));
app.use(errorHandler);

module.exports = app;
