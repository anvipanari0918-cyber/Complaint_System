// Marking a complaint as ragging or harassment (FR-34, BR-4, BR-5, BR-8).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");

let student, staff, admin, cat, sensitive, c;

beforeEach(async () => {
  await resetDb();
  [student, staff, admin] = await Promise.all([makeUser("STUDENT"), makeUser("STAFF"), makeUser("ADMIN")]);
  cat = await makeCategory({ staffId: staff.id, defaultPriority: "LOW" });
  sensitive = await makeCategory({ name: "Ragging/Harassment", isSensitive: true, defaultPriority: "HIGH", staffId: null });
  c = await fileComplaint(student, cat.id, { isAnonymous: true });
});
afterAll(() => prisma.$disconnect());

const mark = (u, code, note = "Seniors are demanding money from first years") =>
  api().post(`/api/v1/complaints/${code}/mark-sensitive`).set(bearer(u)).send({ note });

describe("POST /complaints/:code/mark-sensitive (FR-34, BR-4)", () => {
  test("assigned staff marks it: sensitive category, High, new deadline, leaves their queue, recorded", async () => {
    const before = await prisma.complaint.findUnique({ where: { code: c.code } });
    const res = await mark(staff, c.code);
    expect(res.status).toBe(200);
    const row = await prisma.complaint.findUnique({ where: { code: c.code }, include: { history: true, comments: true } });
    expect(row.categoryId).toBe(sensitive.id);
    expect(row.priority).toBe("HIGH");
    expect(row.assignedToId).toBeNull();
    expect(row.status).toBe(before.status); // the status itself does not change
    expect(row.dueAt.getTime()).toBeGreaterThan(Date.now());
    expect(row.history.at(-1)).toMatchObject({ fromStatus: before.status, toStatus: before.status, changedById: staff.id });
    expect(row.comments.at(-1)).toMatchObject({ isInternal: true, authorId: staff.id });
    // The complaint is no longer the staff member's, so they can no longer open it (NFR-5).
    expect((await api().get(`/api/v1/complaints/${c.code}`).set(bearer(staff))).status).toBe(404);
  });

  test("the student and the admins are told; messages never name the student (BR-5)", async () => {
    await mark(staff, c.code);
    const notes = await prisma.notification.findMany({ where: { complaintId: (await prisma.complaint.findUnique({ where: { code: c.code } })).id } });
    expect(notes.some((n) => n.userId === student.id && /grievance cell/.test(n.message))).toBe(true);
    expect(notes.some((n) => n.userId === admin.id && /ragging or harassment/.test(n.message))).toBe(true);
    expect(notes.every((n) => !n.message.includes(student.name))).toBe(true);
  });

  test("the admin can mark any open complaint; it goes to the sensitive category's person when set", async () => {
    const cell = await makeUser("ADMIN");
    await prisma.category.update({ where: { id: sensitive.id }, data: { staffId: cell.id } });
    const res = await mark(admin, c.code);
    expect(res.status).toBe(200);
    const row = await prisma.complaint.findUnique({ where: { code: c.code } });
    expect(row.assignedToId).toBe(cell.id);
  });

  test("students cannot use it, staff cannot mark complaints they do not hold, and a note is required", async () => {
    expect((await mark(student, c.code)).status).toBe(403);
    const other = await makeUser("STAFF");
    expect((await mark(other, c.code)).status).toBe(404);
    expect((await mark(staff, c.code, "no")).status).toBe(400);
  });

  test("already sensitive or closed complaints are refused", async () => {
    await mark(admin, c.code);
    const again = await mark(admin, c.code);
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe("ALREADY_SENSITIVE");
    const d = await fileComplaint(student, cat.id);
    await prisma.complaint.update({ where: { code: d.code }, data: { status: "REJECTED" } });
    expect((await mark(admin, d.code)).status).toBe(409);
  });
});

describe("The sensitive category is locked (BR-4)", () => {
  const patch = (body) => api().patch(`/api/v1/categories/${sensitive.id}`).set(bearer(admin)).send(body);

  test("it cannot be hidden or made ordinary, and stays High priority", async () => {
    const hide = await patch({ isActive: false });
    expect(hide.status).toBe(422);
    expect(hide.body.error.code).toBe("SENSITIVE_CATEGORY_LOCKED");
    expect((await patch({ isSensitive: false })).status).toBe(422);
    const lower = await patch({ defaultPriority: "LOW" });
    expect(lower.status).toBe(200);
    expect(lower.body.category.defaultPriority).toBe("HIGH");
  });
});
