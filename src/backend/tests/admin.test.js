// Categories and user management (FR-2, FR-21, FR-23, BR-4).
const { api, prisma, resetDb, makeUser, makeCategory, bearer } = require("./helpers");

let admin, member, student;
beforeEach(async () => {
  await resetDb();
  [admin, member, student] = await Promise.all([makeUser("ADMIN"), makeUser("ADMIN"), makeUser("STUDENT")]);
});
afterAll(() => prisma.$disconnect());

describe("Categories", () => {
  test("everyone lists active categories; only admins see inactive ones and mappings", async () => {
    await makeCategory({ name: "Hostel", staffId: member.id });
    await makeCategory({ name: "Old", isActive: false });
    const s = await api().get("/api/v1/categories").set(bearer(student));
    expect(s.body.categories.map((c) => c.name)).toEqual(["Hostel"]);
    expect(s.body.categories[0].staff).toBeUndefined();
    const a = await api().get("/api/v1/categories").set(bearer(admin));
    expect(a.body.categories).toHaveLength(2);
    expect(a.body.categories[0].staff).toEqual({ id: member.id, name: member.name });
  });

  test("admin creates and edits; sensitive categories are forced to High (BR-4)", async () => {
    const res = await api().post("/api/v1/categories").set(bearer(admin)).send({ name: "Ragging", isSensitive: true, defaultPriority: "LOW", staffId: admin.id });
    expect(res.status).toBe(201);
    expect(res.body.category.defaultPriority).toBe("HIGH");
    const edit = await api().patch(`/api/v1/categories/${res.body.category.id}`).set(bearer(admin)).send({ defaultPriority: "LOW" });
    expect(edit.body.category.defaultPriority).toBe("HIGH");
    const dup = await api().post("/api/v1/categories").set(bearer(admin)).send({ name: "Ragging" });
    expect(dup.status).toBe(409);
  });

  test("a category maps only to an active grievance cell member; students cannot edit (FR-23)", async () => {
    const oldStaff = await makeUser("STAFF"); // staff role removed 2026-12-21
    expect((await api().post("/api/v1/categories").set(bearer(admin)).send({ name: "Fees", staffId: student.id })).status).toBe(400);
    expect((await api().post("/api/v1/categories").set(bearer(admin)).send({ name: "Fees", staffId: oldStaff.id })).status).toBe(400);
    expect((await api().post("/api/v1/categories").set(bearer(admin)).send({ name: "Fees", staffId: member.id })).status).toBe(201);
    expect((await api().post("/api/v1/categories").set(bearer(student)).send({ name: "Transport" })).status).toBe(403);
  });
});

describe("Users", () => {
  test("admin creates grievance cell accounts (FR-2) that can log in; staff accounts are refused", async () => {
    const res = await api().post("/api/v1/users").set(bearer(admin)).send({ name: "New Member", email: "member@college.edu", password: "Member123" });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("ADMIN");
    const login = await api().post("/api/v1/auth/login").send({ email: "member@college.edu", password: "Member123" });
    expect(login.status).toBe(200);
    const staff = await api().post("/api/v1/users").set(bearer(admin)).send({ name: "New Warden", email: "warden@college.edu", role: "STAFF", password: "Warden123" });
    expect(staff.status).toBe(400);
    const promote = await api().patch(`/api/v1/users/${student.id}`).set(bearer(admin)).send({ role: "STAFF" });
    expect(promote.status).toBe(400);
  });

  test("admin lists, filters and deactivates users (FR-23)", async () => {
    const list = await api().get("/api/v1/users?role=ADMIN").set(bearer(admin));
    expect(list.body.items.map((u) => u.id).sort((x, y) => x - y)).toEqual([admin.id, member.id].sort((x, y) => x - y));
    expect(list.body.items[0].passwordHash).toBeUndefined();
    const off = await api().patch(`/api/v1/users/${member.id}`).set(bearer(admin)).send({ isActive: false });
    expect(off.body.user.isActive).toBe(false);
    expect((await api().get("/api/v1/me").set(bearer(member))).status).toBe(401);
  });

  test("admin cannot lock themselves out; students cannot manage users", async () => {
    expect((await api().patch(`/api/v1/users/${admin.id}`).set(bearer(admin)).send({ isActive: false })).status).toBe(409);
    expect((await api().get("/api/v1/users").set(bearer(student))).status).toBe(403);
  });
});

describe("General API behaviour", () => {
  test("health check, unknown routes and bad JSON", async () => {
    expect((await api().get("/api/v1/health")).body).toEqual({ status: "ok" });
    expect((await api().get("/api/v1/nope")).status).toBe(404);
    const bad = await api().post("/api/v1/auth/login").set("Content-Type", "application/json").send("{bad json");
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("INVALID_JSON");
  });

  test("security headers are set (helmet)", async () => {
    const res = await api().get("/api/v1/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
