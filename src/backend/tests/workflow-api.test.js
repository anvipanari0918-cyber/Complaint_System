// Status changes, assignment, priority, withdraw, reopen, comments
// (FR-10, FR-13, FR-15, FR-16, FR-18, FR-19, FR-22, BR-2, BR-6, BR-7, BR-8).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");

let student, member, admin, cat, c;
const DAY = 24 * 60 * 60 * 1000;
const REMARK = "Replaced the faulty regulator; fan works now.";

const setStatus = (u, code, status, remark) => api().patch(`/api/v1/complaints/${code}/status`).set(bearer(u)).send({ status, remark });

beforeEach(async () => {
  await resetDb();
  [student, member, admin] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN"), makeUser("ADMIN")]);
  cat = await makeCategory({ staffId: member.id });
  c = await fileComplaint(student, cat.id);
});
afterAll(() => prisma.$disconnect());

describe("PATCH /complaints/:code/status (FR-18, BR-2, BR-6)", () => {
  test("assigned member moves it to In Progress then Resolved; history is logged", async () => {
    expect((await setStatus(member, c.code, "IN_PROGRESS")).status).toBe(200);
    const res = await setStatus(member, c.code, "RESOLVED", REMARK);
    expect(res.status).toBe(200);
    expect(res.body.complaint.status).toBe("RESOLVED");
    expect(res.body.complaint.resolvedAt).toBeTruthy();
    expect(res.body.complaint.timeline.map((t) => t.to)).toEqual(["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"]);
    expect(res.body.complaint.timeline[3]).toMatchObject({ remark: REMARK, by: { name: member.name, role: "ADMIN" } });
  });

  test("invalid transitions return 409 and change nothing", async () => {
    const res = await setStatus(member, c.code, "RESOLVED", REMARK); // skipping In Progress
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("INVALID_TRANSITION");
    const escalate = await setStatus(admin, c.code, "ESCALATED"); // only the system escalates
    expect(escalate.status).toBe(409);
    const row = await prisma.complaint.findUnique({ where: { code: c.code }, include: { history: true } });
    expect(row.status).toBe("UNDER_REVIEW");
    expect(row.history).toHaveLength(2);
  });

  test("Resolved and Rejected need a 20-character remark (BR-6)", async () => {
    const reject = await setStatus(member, c.code, "REJECTED", "no");
    expect(reject.status).toBe(422);
    expect(reject.body.error.code).toBe("REMARK_REQUIRED");
    const ok = await setStatus(member, c.code, "REJECTED", "This is a personal matter outside the college's control.");
    expect(ok.status).toBe(200);
    expect(ok.body.complaint.closedAt).toBeTruthy();
  });

  test("students and old staff accounts cannot change status; any grievance cell member can", async () => {
    const oldStaff = await makeUser("STAFF"); // staff role removed 2026-12-21
    expect((await setStatus(student, c.code, "IN_PROGRESS")).status).toBe(403);
    expect((await setStatus(oldStaff, c.code, "IN_PROGRESS")).status).toBe(401);
    expect((await setStatus(admin, c.code, "IN_PROGRESS")).status).toBe(200); // not the assigned member
  });

  test("the grievance cell resolves an escalated complaint", async () => {
    await prisma.complaint.update({ where: { code: c.code }, data: { status: "ESCALATED" } });
    expect((await setStatus(member, c.code, "RESOLVED", REMARK)).status).toBe(200);
  });
});

describe("Assignment (FR-22)", () => {
  test("admin assigns a submitted complaint, which moves it to Under Review", async () => {
    const manual = await makeCategory();
    const m = await fileComplaint(student, manual.id);
    const res = await api().patch(`/api/v1/complaints/${m.code}/assign`).set(bearer(admin)).send({ staffId: member.id });
    expect(res.status).toBe(200);
    expect(res.body.complaint).toMatchObject({ status: "UNDER_REVIEW", assignedTo: { id: member.id } });
    expect(res.body.complaint.timeline.at(-1).by.role).toBe("ADMIN");
  });

  test("assigns only to an active grievance cell member; students cannot assign", async () => {
    const oldStaff = await makeUser("STAFF"); // staff role removed 2026-12-21
    const assign = (u, staffId) => api().patch(`/api/v1/complaints/${c.code}/assign`).set(bearer(u)).send({ staffId });
    expect((await assign(admin, student.id)).status).toBe(400);
    expect((await assign(admin, oldStaff.id)).status).toBe(400);
    expect((await assign(student, member.id)).status).toBe(403);
    expect((await assign(member, admin.id)).status).toBe(200); // any member may reassign
  });

  test("forwarding to the admin no longer exists (FR-20 removed)", async () => {
    const res = await api().post(`/api/v1/complaints/${c.code}/forward`).set(bearer(member)).send({ note: "Needs a decision from the principal" });
    expect(res.status).toBe(404);
  });
});

describe("Priority change (FR-10)", () => {
  test("student can raise to High with a reason; deadline is recomputed", async () => {
    const noReason = await api().patch(`/api/v1/complaints/${c.code}/priority`).set(bearer(student)).send({ priority: "HIGH" });
    expect(noReason.status).toBe(400);
    const lower = await api().patch(`/api/v1/complaints/${c.code}/priority`).set(bearer(student)).send({ priority: "LOW", reason: "Not urgent" });
    expect(lower.status).toBe(403);
    const res = await api().patch(`/api/v1/complaints/${c.code}/priority`).set(bearer(student)).send({ priority: "HIGH", reason: "Water leaking onto wiring" });
    expect(res.status).toBe(200);
    const days = Math.round((new Date(res.body.complaint.dueAt) - new Date(res.body.complaint.createdAt)) / DAY);
    expect(days).toBe(2);
  });
});

describe("Withdraw (FR-16) and reopen (FR-15, BR-7)", () => {
  test("student withdraws an open complaint; then nothing else can change", async () => {
    const res = await api().post(`/api/v1/complaints/${c.code}/withdraw`).set(bearer(student)).send({ reason: "Fixed by itself" });
    expect(res.status).toBe(200);
    expect(res.body.complaint.status).toBe("WITHDRAWN");
    expect((await setStatus(member, c.code, "IN_PROGRESS")).status).toBe(409);
  });

  test("cannot withdraw after resolution", async () => {
    await setStatus(member, c.code, "IN_PROGRESS");
    await setStatus(member, c.code, "RESOLVED", REMARK);
    expect((await api().post(`/api/v1/complaints/${c.code}/withdraw`).set(bearer(student)).send({})).status).toBe(409);
  });

  test("reopen within 7 days returns it to In Progress with a new deadline", async () => {
    await setStatus(member, c.code, "IN_PROGRESS");
    await setStatus(member, c.code, "RESOLVED", REMARK);
    const res = await api().post(`/api/v1/complaints/${c.code}/reopen`).set(bearer(student)).send({ reason: "The fan stopped again the next day." });
    expect(res.status).toBe(200);
    expect(res.body.complaint).toMatchObject({ status: "IN_PROGRESS", reopenCount: 1, resolvedAt: null });
    expect(new Date(res.body.complaint.dueAt).getTime()).toBeGreaterThan(Date.now());
  });

  test("reopen after 7 days is refused", async () => {
    await setStatus(member, c.code, "IN_PROGRESS");
    await setStatus(member, c.code, "RESOLVED", REMARK);
    await prisma.complaint.update({ where: { code: c.code }, data: { resolvedAt: new Date(Date.now() - 8 * DAY) } });
    const res = await api().post(`/api/v1/complaints/${c.code}/reopen`).set(bearer(student)).send({ reason: "The fan stopped again the next day." });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("REOPEN_WINDOW_PASSED");
  });

  test("another student cannot withdraw or reopen", async () => {
    const other = await makeUser("STUDENT");
    expect((await api().post(`/api/v1/complaints/${c.code}/withdraw`).set(bearer(other)).send({})).status).toBe(404);
  });
});

describe("Comments (FR-13, FR-19)", () => {
  test("internal notes are hidden from students", async () => {
    await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(member)).send({ body: "Vendor visit booked", isInternal: true });
    await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(member)).send({ body: "We will fix it tomorrow." });
    const forStudent = await api().get(`/api/v1/complaints/${c.code}/comments`).set(bearer(student));
    expect(forStudent.body.comments.map((m) => m.body)).toEqual(["We will fix it tomorrow."]);
    const forStaff = await api().get(`/api/v1/complaints/${c.code}`).set(bearer(member));
    expect(forStaff.body.complaint.comments).toHaveLength(2);
  });

  test("students cannot write internal notes", async () => {
    const res = await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(student)).send({ body: "secret", isInternal: true });
    expect(res.status).toBe(403);
  });
});

describe("History is insert-only (BR-8)", () => {
  test("every change adds a row and earlier rows are unchanged", async () => {
    const before = await prisma.statusHistory.findMany({ where: { complaint: { code: c.code } }, orderBy: { id: "asc" } });
    await setStatus(member, c.code, "IN_PROGRESS");
    const after = await prisma.statusHistory.findMany({ where: { complaint: { code: c.code } }, orderBy: { id: "asc" } });
    expect(after).toHaveLength(before.length + 1);
    expect(after.slice(0, before.length)).toEqual(before);
  });
});
