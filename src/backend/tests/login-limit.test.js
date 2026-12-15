// NFR-4: failed logins are limited per account and address, so one person's typos (or an attacker)
// cannot lock everyone on a shared campus address out. The main suites skip the limiter; this file
// builds the same limiters with skipping off, in front of a stand-in login handler.
const express = require("express");
const request = require("supertest");
const { makeLoginLimiters } = require("../src/routes/auth");

function appWithLimiters() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.post("/login", ...makeLoginLimiters({ skip: () => false }), (req, res) =>
    req.body.password === "right" ? res.json({ ok: true }) : res.status(401).json({ error: { code: "UNAUTHORIZED" } }),
  );
  return app;
}
const attempt = (app, email, password, ip = "203.0.113.7") =>
  request(app).post("/login").set("X-Forwarded-For", ip).send({ email, password });

test("10 wrong passwords for one account block that account from that address", async () => {
  const app = appWithLimiters();
  for (let i = 0; i < 10; i++) expect((await attempt(app, "asha@college.edu", "wrong")).status).toBe(401);
  const blocked = await attempt(app, "asha@college.edu", "right");
  expect(blocked.status).toBe(429);
  expect(blocked.body.error.code).toBe("TOO_MANY_ATTEMPTS");
});

test("other students on the same campus address can still log in", async () => {
  const app = appWithLimiters();
  for (let i = 0; i < 10; i++) await attempt(app, "asha@college.edu", "wrong");
  expect((await attempt(app, "ravi@college.edu", "right")).status).toBe(200);
  expect((await attempt(app, "ASHA@college.edu ", "right")).status).toBe(429); // same account, other spelling
});

test("successful logins never count", async () => {
  const app = appWithLimiters();
  for (let i = 0; i < 15; i++) expect((await attempt(app, "asha@college.edu", "right")).status).toBe(200);
});

test("guessing across many accounts from one address is blocked after 100 failures", async () => {
  const app = appWithLimiters();
  for (let i = 0; i < 100; i++) await attempt(app, `user${i}@college.edu`, "wrong");
  expect((await attempt(app, "new@college.edu", "right")).status).toBe(429);
  expect((await attempt(app, "new@college.edu", "right", "198.51.100.9")).status).toBe(200); // another address is unaffected
});
