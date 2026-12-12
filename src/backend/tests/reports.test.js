// Feedback (FR-14), reports and exports (FR-30 to FR-32, BR-5), staff statistics (FR-33),
// deadline rules (FR-24, BR-3).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");

const DAY = 24 * 60 * 60 * 1000;
const REMARK = "Replaced the faulty regulator; fan works now.";
let student, other, staff, admin, cat;

async function resolve(code, by = staff) {
  await api().patch(`/api/v1/complaints/${code}/status`).set(bearer(by)).send({ status: "IN_PROGRESS" });
  const res = await api().patch(`/api/v1/complaints/${code}/status`).set(bearer(by)).send({ status: "RESOLVED", remark: REMARK });
  expect(res.status).toBe(200);
}
const rate = (u, code, body) => api().post(`/api/v1/complaints/${code}/feedback`).set(bearer(u)).send(body);
const summary = async (q = "") => api().get(`/api/v1/reports/summary${q}`).set(bearer(admin));

beforeEach(async () => {
  await resetDb();
  [student, other, staff, admin] = await Promise.all([makeUser("STUDENT"), makeUser("STUDENT"), makeUser("STAFF"), makeUser("ADMIN")]);
  cat = await makeCategory({ name: "Hostel", staffId: staff.id });
});
afterAll(() => prisma.$disconnect());

describe("feedback (FR-14)", () => {
  test("the student rates a resolved complaint; staff and admin see the rating; staff is told", async () => {
    const c = await fileComplaint(student, cat.id);
    expect((await rate(student, c.code, { rating: 4 })).status).toBe(409); // not resolved yet
    await resolve(c.code);

    const res = await rate(student, c.code, { rating: 4, comment: "Fixed quickly, thank you." });
    expect(res.status).toBe(200);
    expect(res.body.complaint.feedback).toMatchObject({ rating: 4, comment: "Fixed quickly, thank you." });
    const seen = await api().get(`/api/v1/complaints/${c.code}`).set(bearer(staff));
    expect(seen.body.complaint.feedback.rating).toBe(4);
    const [n] = await prisma.notification.findMany({ where: { userId: staff.id, type: "FEEDBACK_GIVEN" } });
    expect(n.message).toMatch(/rated complaint .* 4 out of 5/);
  });

  test("only the owner can rate, with a whole number from 1 to 5", async () => {
    const c = await fileComplaint(student, cat.id);
    await resolve(c.code);
    expect((await rate(other, c.code, { rating: 5 })).status).toBe(404);
    expect((await rate(staff, c.code, { rating: 5 })).status).toBe(403);
    expect((await rate(student, c.code, { rating: 6 })).status).toBe(400);
    expect((await rate(student, c.code, { rating: 2.5 })).status).toBe(400);
  });

  test("the rating can be changed until the complaint closes, then it is final", async () => {
    const c = await fileComplaint(student, cat.id);
    await resolve(c.code);
    await rate(student, c.code, { rating: 2 });
    expect((await rate(student, c.code, { rating: 3 })).body.complaint.feedback.rating).toBe(3);
    expect(await prisma.feedback.count()).toBe(1);
    await prisma.complaint.update({ where: { code: c.code }, data: { closedAt: new Date() } });
    const res = await rate(student, c.code, { rating: 5 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("RATING_FINAL");
  });
});

describe("report summary (FR-30, FR-31)", () => {
  test("totals, categories, resolution time and ratings", async () => {
    const library = await makeCategory({ name: "Library", staffId: staff.id });
    const a = await fileComplaint(student, cat.id);
    const b = await fileComplaint(student, cat.id);
    await fileComplaint(student, library.id);
    await resolve(a.code);
    // a: resolved 30 hours after submission
    const created = new Date(Date.now() - 30 * 60 * 60 * 1000);
    await prisma.complaint.update({ where: { code: a.code }, data: { createdAt: created, resolvedAt: new Date(created.getTime() + 30 * 60 * 60 * 1000) } });
    await rate(student, a.code, { rating: 5 });
    await prisma.complaint.update({ where: { code: b.code }, data: { dueAt: new Date(Date.now() - 1000) } });

    const res = await summary();
    expect(res.status).toBe(200);
    expect(res.body.totals).toEqual({ total: 3, open: 2, overdue: 1, escalated: 0, resolved: 1, rejected: 0, withdrawn: 0 });
    expect(res.body.byCategory.map((c) => [c.name, c.total, c.open, c.resolved])).toEqual([["Hostel", 2, 1, 1], ["Library", 1, 1, 0]]);
    expect(res.body.resolution).toMatchObject({ count: 1, avgHours: 30, withinDeadlinePct: 100 });
    expect(res.body.rating).toMatchObject({ count: 1, average: 5 });
    expect(res.body.byStatus.find((s) => s.status === "RESOLVED").count).toBe(1);
    expect(res.body.monthly.reduce((n, m) => n + m.submitted, 0)).toBe(3);
  });

  test("filters by category and by date; rejects a start after the end", async () => {
    const library = await makeCategory({ name: "Library" });
    await fileComplaint(student, cat.id);
    await fileComplaint(student, library.id);
    expect((await summary(`?categoryId=${library.id}`)).body.totals.total).toBe(1);
    const old = new Date(Date.now() - 40 * DAY).toISOString().slice(0, 10);
    const older = new Date(Date.now() - 50 * DAY).toISOString().slice(0, 10);
    expect((await summary(`?from=${older}&to=${old}`)).body.totals.total).toBe(0);
    expect((await summary(`?from=${old}&to=${older}`)).status).toBe(400);
  });

  test("only admins can see reports", async () => {
    expect((await api().get("/api/v1/reports/summary").set(bearer(staff))).status).toBe(403);
    expect((await api().get("/api/v1/reports/export.csv").set(bearer(student))).status).toBe(403);
  });
});

describe("exports (FR-32)", () => {
  test("CSV lists complaints, hides anonymous students and neutralises formulas", async () => {
    const named = await makeUser("STUDENT", { name: "Kiran Deshmukh" });
    const hidden = await makeUser("STUDENT", { name: "Meera Joshi" });
    await fileComplaint(named, cat.id, { title: "=HYPERLINK(\"http://x\")" });
    await fileComplaint(hidden, cat.id, { isAnonymous: true });

    const res = await api().get("/api/v1/reports/export.csv").set(bearer(admin));
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/csv/);
    expect(res.headers["content-disposition"]).toMatch(/attachment; filename="campusvoice-complaints-/);
    const lines = res.text.replace(/^﻿/, "").trim().split("\r\n");
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatch(/^"Complaint ID","Title"/);
    expect(res.text).toContain("Kiran Deshmukh");
    expect(res.text).not.toContain("Meera");
    expect(res.text).toContain("Anonymous student");
    expect(res.text).toContain(`"'=HYPERLINK(""http://x"")"`);
  });

  test("PDF summary is a PDF file", async () => {
    await fileComplaint(student, cat.id);
    const res = await api().get("/api/v1/reports/export.pdf").set(bearer(admin)).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on("data", (d) => chunks.push(d));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("application/pdf");
    expect(res.body.subarray(0, 5).toString()).toBe("%PDF-");
    expect(res.body.length).toBeGreaterThan(1500);
  });
});

describe("staff statistics (FR-33)", () => {
  test("open, overdue, resolved this month and average rating for the signed-in staff member", async () => {
    const a = await fileComplaint(student, cat.id);
    const b = await fileComplaint(student, cat.id);
    await fileComplaint(student, cat.id);
    await resolve(a.code);
    await rate(student, a.code, { rating: 4 });
    await prisma.complaint.update({ where: { code: b.code }, data: { dueAt: new Date(Date.now() - 1000) } });

    const res = await api().get("/api/v1/stats/me").set(bearer(staff));
    expect(res.body).toEqual({ open: 2, overdue: 1, resolvedThisMonth: 1, averageRating: 4, ratingCount: 1 });
    expect((await api().get("/api/v1/stats/me").set(bearer(student))).status).toBe(403);
  });
});

describe("deadline rules (FR-24, BR-3)", () => {
  test("the admin reads and changes deadlines; new complaints use them", async () => {
    const get = await api().get("/api/v1/sla-rules").set(bearer(admin));
    expect(get.body.rules).toEqual({ HIGH: 2, MEDIUM: 5, LOW: 7 });

    const put = await api().put("/api/v1/sla-rules").set(bearer(admin)).send({ HIGH: 1, MEDIUM: 3, LOW: 10 });
    expect(put.status).toBe(200);
    expect(put.body.rules).toEqual({ HIGH: 1, MEDIUM: 3, LOW: 10 });
    const c = await fileComplaint(student, cat.id); // Medium
    const days = (new Date(c.dueAt) - new Date(c.createdAt)) / DAY;
    expect(Math.round(days)).toBe(3);
  });

  test("rules must be whole days and ordered High ≤ Medium ≤ Low; only admins may change them", async () => {
    expect((await api().put("/api/v1/sla-rules").set(bearer(admin)).send({ HIGH: 6, MEDIUM: 3, LOW: 10 })).status).toBe(400);
    expect((await api().put("/api/v1/sla-rules").set(bearer(admin)).send({ HIGH: 0, MEDIUM: 3, LOW: 10 })).status).toBe(400);
    expect((await api().put("/api/v1/sla-rules").set(bearer(staff)).send({ HIGH: 1, MEDIUM: 3, LOW: 10 })).status).toBe(403);
  });
});
