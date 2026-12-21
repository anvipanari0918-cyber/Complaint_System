// Registration, login and profile (FR-1 to FR-5, NFR-4).
const { api, prisma, resetDb, makeUser, bearer, PASSWORD } = require("./helpers");

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const student = { name: "Asha Test", email: "asha@college.edu", rollNo: "CS-001", department: "CSE", password: "Secret123" };

describe("POST /auth/register (FR-1)", () => {
  test("creates a student, hashes the password and returns a token", async () => {
    const res = await api().post("/api/v1/auth/register").send(student);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: "asha@college.edu", role: "STUDENT" });
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.token).toBeTruthy();
    const row = await prisma.user.findUnique({ where: { email: "asha@college.edu" } });
    expect(row.passwordHash).not.toBe(student.password);
    expect(row.passwordHash).toMatch(/^\$2[ab]\$/); // bcrypt (NFR-4)
  });

  test("ignores an attempt to register as admin (FR-2)", async () => {
    const res = await api().post("/api/v1/auth/register").send({ ...student, role: "ADMIN" });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("STUDENT");
  });

  test("rejects non-college email domains", async () => {
    const res = await api().post("/api/v1/auth/register").send({ ...student, email: "asha@gmail.com" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("rejects weak passwords and missing fields", async () => {
    const weak = await api().post("/api/v1/auth/register").send({ ...student, password: "short" });
    expect(weak.status).toBe(400);
    const missing = await api().post("/api/v1/auth/register").send({ email: "x@college.edu" });
    expect(missing.status).toBe(400);
    expect(missing.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(["name", "rollNo", "password"]));
  });

  test("rejects a duplicate email with 409", async () => {
    await api().post("/api/v1/auth/register").send(student);
    const res = await api().post("/api/v1/auth/register").send({ ...student, rollNo: "CS-002" });
    expect(res.status).toBe(409);
  });
});

describe("POST /auth/login (FR-3)", () => {
  test("returns a token that works on /me", async () => {
    const u = await makeUser("ADMIN");
    const res = await api().post("/api/v1/auth/login").send({ email: u.email.toUpperCase(), password: PASSWORD });
    expect(res.status).toBe(200);
    const me = await api().get("/api/v1/me").set("Authorization", `Bearer ${res.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toMatchObject({ id: u.id, role: "ADMIN" });
  });

  test("an old staff account can no longer log in or use its session (staff role removed)", async () => {
    const u = await makeUser("STAFF"); // left over from before 2026-12-21
    const res = await api().post("/api/v1/auth/login").send({ email: u.email, password: PASSWORD });
    expect(res.status).toBe(403);
    expect(res.body.error.message).toMatch(/no longer used/);
    const me = await api().get("/api/v1/me").set("Authorization", `Bearer ${u.token}`);
    expect(me.status).toBe(401);
  });

  test("same error for wrong password and unknown email", async () => {
    const u = await makeUser();
    const wrong = await api().post("/api/v1/auth/login").send({ email: u.email, password: "nope12345" });
    const unknown = await api().post("/api/v1/auth/login").send({ email: "ghost@college.edu", password: "nope12345" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  test("deactivated users cannot log in or use old tokens (FR-23)", async () => {
    const u = await makeUser();
    await prisma.user.update({ where: { id: u.id }, data: { isActive: false } });
    const login = await api().post("/api/v1/auth/login").send({ email: u.email, password: PASSWORD });
    expect(login.status).toBe(403);
    const me = await api().get("/api/v1/me").set(bearer(u));
    expect(me.status).toBe(401);
  });
});

describe("/me (FR-5)", () => {
  test("requires a valid token", async () => {
    expect((await api().get("/api/v1/me")).status).toBe(401);
    expect((await api().get("/api/v1/me").set("Authorization", "Bearer not-a-token")).status).toBe(401);
  });

  test("updates own profile but not role", async () => {
    const u = await makeUser();
    const ok = await api().patch("/api/v1/me").set(bearer(u)).send({ phone: "9999999999" });
    expect(ok.status).toBe(200);
    expect(ok.body.user.phone).toBe("9999999999");
    const role = await api().patch("/api/v1/me").set(bearer(u)).send({ role: "ADMIN" });
    expect(role.status).toBe(400);
  });

  test("changes password only with the current one", async () => {
    const u = await makeUser();
    const bad = await api().patch("/api/v1/me/password").set(bearer(u)).send({ currentPassword: "wrong", newPassword: "NewPass123" });
    expect(bad.status).toBe(400);
    const good = await api().patch("/api/v1/me/password").set(bearer(u)).send({ currentPassword: PASSWORD, newPassword: "NewPass123" });
    expect(good.status).toBe(200);
    const login = await api().post("/api/v1/auth/login").send({ email: u.email, password: "NewPass123" });
    expect(login.status).toBe(200);
  });

  test("a password change signs out other sessions but keeps this one (NFR-4)", async () => {
    const u = await makeUser();
    const other = { Authorization: `Bearer ${(await api().post("/api/v1/auth/login").send({ email: u.email, password: PASSWORD })).body.token}` };
    expect((await api().get("/api/v1/me").set(other)).status).toBe(200);
    const res = await api().patch("/api/v1/me/password").set(bearer(u)).send({ currentPassword: PASSWORD, newPassword: "NewPass123" });
    expect(res.status).toBe(200);
    expect((await api().get("/api/v1/me").set(other)).status).toBe(401);
    expect((await api().get("/api/v1/me").set(bearer(u))).status).toBe(401);
    expect((await api().get("/api/v1/me").set({ Authorization: `Bearer ${res.body.token}` })).status).toBe(200);
  });
});
