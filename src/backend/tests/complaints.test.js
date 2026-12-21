// Creating, listing and viewing complaints (FR-6 to FR-12, FR-17, FR-21, BR-1, BR-3, BR-4, BR-5, NFR-5).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");

let student, other, member, admin, cat;
beforeEach(async () => {
  await resetDb();
  [student, other, member, admin] = await Promise.all([makeUser("STUDENT"), makeUser("STUDENT"), makeUser("ADMIN"), makeUser("ADMIN")]);
  cat = await makeCategory({ staffId: member.id });
});
afterAll(() => prisma.$disconnect());

const DAY = 24 * 60 * 60 * 1000;

describe("POST /complaints", () => {
  test("returns a code, logs history and auto-assigns to the category's grievance cell member (FR-9, FR-21, BR-1)", async () => {
    const c = await fileComplaint(student, cat.id);
    expect(c.code).toMatch(new RegExp(`^CV-${new Date().getFullYear()}-\\d{6}$`));
    expect(c.status).toBe("UNDER_REVIEW");
    expect(c.assignedTo).toEqual({ id: member.id, name: member.name });
    expect(c.timeline.map((t) => [t.from, t.to])).toEqual([
      [null, "SUBMITTED"],
      ["SUBMITTED", "UNDER_REVIEW"],
    ]);
    expect(c.timeline[1].by.role).toBe("SYSTEM");
  });

  test("stays SUBMITTED when the category has no grievance cell member mapped", async () => {
    const manual = await makeCategory();
    const c = await fileComplaint(student, manual.id);
    expect(c.status).toBe("SUBMITTED");
    expect(c.assignedTo).toBeNull();
  });

  test("sets the deadline from the priority (BR-3)", async () => {
    const low = await makeCategory({ defaultPriority: "LOW" });
    const c1 = await fileComplaint(student, cat.id); // MEDIUM: 5 days
    const c2 = await fileComplaint(student, low.id); // LOW: 7 days
    const days = (c) => Math.round((new Date(c.dueAt) - new Date(c.createdAt)) / DAY);
    expect(c1.priority).toBe("MEDIUM");
    expect(days(c1)).toBe(5);
    expect(days(c2)).toBe(7);
  });

  test("urgent needs a reason and gives HIGH priority (FR-10)", async () => {
    const res = await api()
      .post("/api/v1/complaints")
      .set(bearer(student))
      .send({ categoryId: cat.id, title: "Exam hall locked", description: "The exam hall is locked and the exam starts in an hour.", urgent: true });
    expect(res.status).toBe(400);
    const c = await fileComplaint(student, cat.id, { urgent: true, priorityReason: "Exam starts in one hour" });
    expect(c.priority).toBe("HIGH");
    expect(c.priorityReason).toBe("Exam starts in one hour");
  });

  test("sensitive category is always HIGH (BR-4)", async () => {
    const sensitive = await makeCategory({ isSensitive: true, defaultPriority: "LOW", staffId: admin.id });
    const c = await fileComplaint(student, sensitive.id, { isAnonymous: true });
    expect(c.priority).toBe("HIGH");
    expect(c.assignedTo.id).toBe(admin.id);
  });

  test("refuses a complaint without a category (TC-2)", async () => {
    const res = await api().post("/api/v1/complaints").set(bearer(student)).send({ title: "Broken bench", description: "A bench in the corridor is broken and unsafe." });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toContainEqual({ field: "categoryId", message: "Choose a category" });
    const empty = await api().post("/api/v1/complaints").set(bearer(student)).send({ categoryId: "", title: "Broken bench", description: "A bench in the corridor is broken and unsafe." });
    expect(empty.body.error.details).toContainEqual({ field: "categoryId", message: "Choose a category" });
    expect(await prisma.complaint.count()).toBe(0);
  });

  test("validates fields and category", async () => {
    const short = await api().post("/api/v1/complaints").set(bearer(student)).send({ categoryId: cat.id, title: "Hi", description: "short" });
    expect(short.status).toBe(400);
    const inactive = await makeCategory({ isActive: false });
    const res = await api()
      .post("/api/v1/complaints")
      .set(bearer(student))
      .send({ categoryId: inactive.id, title: "Broken bench", description: "A bench in the corridor is broken and unsafe." });
    expect(res.status).toBe(400);
  });

  test("only students can file complaints", async () => {
    const res = await api().post("/api/v1/complaints").set(bearer(member)).send({ categoryId: cat.id, title: "Broken bench", description: "A bench in the corridor is broken and unsafe." });
    expect(res.status).toBe(403);
  });

  test("codes stay unique when many complaints arrive at once (BR-1)", async () => {
    const list = await Promise.all(Array.from({ length: 20 }, () => fileComplaint(student, cat.id)));
    const codes = list.map((c) => c.code);
    expect(new Set(codes).size).toBe(20);
    const numbers = codes.map((c) => Number(c.slice(-6))).sort((a, b) => a - b);
    expect(numbers).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });
});

describe("GET /complaints (FR-11, FR-17, FR-25)", () => {
  test("students see their own; every grievance cell member sees all and can list their own queue (FR-11, FR-17)", async () => {
    const member2 = await makeUser("ADMIN");
    const cat2 = await makeCategory({ staffId: member2.id });
    await fileComplaint(student, cat.id);
    await fileComplaint(other, cat2.id);

    const mine = await api().get("/api/v1/complaints").set(bearer(student));
    expect(mine.body.total).toBe(1);
    for (const u of [member, member2, admin]) expect((await api().get("/api/v1/complaints").set(bearer(u))).body.total).toBe(2);
    const queue = await api().get(`/api/v1/complaints?assignedTo=${member2.id}`).set(bearer(member2));
    expect(queue.body.total).toBe(1);
    expect(queue.body.items[0].category.id).toBe(cat2.id);
  });

  test("filters by status, priority and search text, and paginates", async () => {
    await fileComplaint(student, cat.id, { title: "Wi-Fi down in library" });
    await fileComplaint(student, cat.id, { title: "Broken chair in lab", urgent: true, priorityReason: "Someone may get hurt" });
    await fileComplaint(student, cat.id, { title: "Wi-Fi slow in hostel" });
    const q = (s) => api().get(`/api/v1/complaints?${s}`).set(bearer(admin));
    expect((await q("q=Wi-Fi")).body.total).toBe(2);
    expect((await q("priority=HIGH")).body.total).toBe(1);
    expect((await q("status=UNDER_REVIEW,RESOLVED")).body.total).toBe(3);
    expect((await q("status=RESOLVED")).body.total).toBe(0);
    const page = await q("pageSize=2&page=2");
    expect(page.body.items).toHaveLength(1);
    expect((await q("status=NOPE")).status).toBe(400);
  });

  test("overdue filter uses the deadline", async () => {
    const c = await fileComplaint(student, cat.id);
    await fileComplaint(student, cat.id);
    await prisma.complaint.update({ where: { code: c.code }, data: { dueAt: new Date(Date.now() - DAY) } });
    const res = await api().get("/api/v1/complaints?overdue=true").set(bearer(member));
    expect(res.body.items.map((i) => i.code)).toEqual([c.code]);
    expect(res.body.items[0].isOverdue).toBe(true);
  });
});

describe("GET /complaints/:code (FR-12, NFR-5)", () => {
  test("the owner and any grievance cell member can view; other students get 404", async () => {
    const c = await fileComplaint(student, cat.id);
    for (const u of [student, member, admin]) {
      expect((await api().get(`/api/v1/complaints/${c.code}`).set(bearer(u))).status).toBe(200);
    }
    const res = await api().get(`/api/v1/complaints/${c.code}`).set(bearer(other));
    expect(res.status).toBe(404); // not 403: do not reveal that the complaint exists
    expect((await api().get("/api/v1/complaints/CV-2000-999999").set(bearer(admin))).status).toBe(404);
  });
});

describe("Anonymous complaints (FR-8, BR-5)", () => {
  test("the grievance cell never sees who filed it; the student does", async () => {
    const c = await fileComplaint(student, cat.id, { isAnonymous: true });
    await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(student)).send({ body: "Any update on this?" });

    for (const u of [member, admin]) {
      const res = await api().get(`/api/v1/complaints/${c.code}`).set(bearer(u));
      const text = JSON.stringify(res.body);
      expect(res.body.complaint.student.name).toBe("Anonymous student");
      expect(text).not.toContain(student.name);
      expect(text).not.toContain(student.email);
      expect(text).not.toContain(student.rollNo);
      const list = await api().get("/api/v1/complaints").set(bearer(u));
      expect(JSON.stringify(list.body)).not.toContain(student.email);
    }
    const own = await api().get(`/api/v1/complaints/${c.code}`).set(bearer(student));
    expect(own.body.complaint.student.email).toBe(student.email);
  });
});
