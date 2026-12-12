// Shared test helpers. All data here is created by the tests themselves.
const fs = require("node:fs");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/db");
const config = require("../src/config");
const { signToken } = require("../src/middleware/auth");

const api = () => request(app);
const PASSWORD = "Passw0rd!";
const HASH = bcrypt.hashSync(PASSWORD, 4); // low cost: tests only
let n = 0;

const { clearTestDb } = require("../scripts/reset-test-db");

async function resetDb() {
  await clearTestDb(); // refuses any database except campusvoice_test
  fs.rmSync(config.uploadDir, { recursive: true, force: true });
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

async function makeUser(role = "STUDENT", extra = {}) {
  n += 1;
  const user = await prisma.user.create({
    data: {
      name: `Test ${role.toLowerCase()} ${n}`,
      email: `${role.toLowerCase()}${n}@college.edu`,
      role,
      rollNo: role === "STUDENT" ? `T${n}` : null,
      department: "CSE",
      passwordHash: HASH,
      emailVerifiedAt: new Date(),
      ...extra,
    },
  });
  return { ...user, token: signToken(user) };
}

async function makeCategory(extra = {}) {
  n += 1;
  return prisma.category.create({ data: { name: `Category ${n}`, defaultPriority: "MEDIUM", ...extra } });
}

const bearer = (u) => ({ Authorization: `Bearer ${u.token}` });

// Creates a complaint through the API and returns the response body's complaint.
async function fileComplaint(student, categoryId, fields = {}) {
  const res = await api()
    .post("/api/v1/complaints")
    .set(bearer(student))
    .field("categoryId", String(categoryId))
    .field("title", fields.title || "Fan not working in room")
    .field("description", fields.description || "The ceiling fan in room 12 has not worked for a week.")
    .field("isAnonymous", String(Boolean(fields.isAnonymous)))
    .field("urgent", String(Boolean(fields.urgent)))
    .field("priorityReason", fields.priorityReason || "");
  if (res.status !== 201) throw new Error(`fileComplaint failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.complaint;
}

module.exports = { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint, PASSWORD };
