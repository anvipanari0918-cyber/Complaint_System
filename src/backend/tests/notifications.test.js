// In-app notifications (FR-26, FR-27, BR-5).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");

let student, member, admin, cat;
const REMARK = "Replaced the faulty regulator; fan works now.";
const inbox = async (u, q = "") => (await api().get(`/api/v1/notifications${q}`).set(bearer(u))).body;

beforeEach(async () => {
  await resetDb();
  [student, member, admin] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN"), makeUser("ADMIN")]);
  cat = await makeCategory({ staffId: member.id });
});
afterAll(() => prisma.$disconnect());

test("the assigned grievance cell member is told about a new complaint; all admins are told when nobody is assigned (FR-27)", async () => {
  const c = await fileComplaint(student, cat.id, { title: "Fan broken in room 12" });
  const s = await inbox(member);
  expect(s.unreadCount).toBe(1);
  expect(s.items[0]).toMatchObject({ type: "ASSIGNED", complaintCode: c.code, isRead: false });
  expect(s.items[0].message).toContain("Fan broken in room 12");
  expect((await inbox(admin)).unreadCount).toBe(0);

  const manual = await makeCategory();
  await fileComplaint(student, manual.id);
  const a = await inbox(admin);
  expect(a.items[0].message).toMatch(/needs to be assigned/);
  expect((await inbox(student)).unreadCount).toBe(0); // nobody is told about their own action
});

test("the student is told about every status change", async () => {
  const c = await fileComplaint(student, cat.id);
  await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "IN_PROGRESS" });
  await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "RESOLVED", remark: REMARK });
  const s = await inbox(student);
  expect(s.items.map((n) => n.message)).toEqual([`Your complaint ${c.code} is now Resolved`, `Your complaint ${c.code} is now In progress`]);
});

test("replies notify the other side; internal notes do not reach the student", async () => {
  const c = await fileComplaint(student, cat.id);
  await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(member)).send({ body: "Vendor booked", isInternal: true });
  expect((await inbox(student)).unreadCount).toBe(0);
  await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(member)).send({ body: "We will fix it tomorrow." });
  expect((await inbox(student)).items[0].type).toBe("COMMENT_ADDED");
  await api().post(`/api/v1/complaints/${c.code}/comments`).set(bearer(student)).send({ body: "Thank you" });
  expect((await inbox(member)).items[0].message).toMatch(/added a comment/);
});

test("marking a complaint as ragging notifies the other admins; anonymous complaints never name the student (FR-34, BR-5)", async () => {
  await makeCategory({ name: "Ragging/Harassment", isSensitive: true, defaultPriority: "HIGH" });
  const c = await fileComplaint(student, cat.id, { isAnonymous: true });
  await api().post(`/api/v1/complaints/${c.code}/mark-sensitive`).set(bearer(member)).send({ note: "Describes ragging in the hostel" });
  const a = await inbox(admin);
  expect(a.items[0].type).toBe("FORWARDED");
  const all = JSON.stringify([await inbox(member), a]);
  expect(all).not.toContain(student.name);
  expect(all).not.toContain(student.email);
});

test("mark one or all as read; others' notifications are not reachable", async () => {
  await fileComplaint(student, cat.id);
  await fileComplaint(student, cat.id);
  const s = await inbox(member);
  expect(s.unreadCount).toBe(2);
  expect((await api().patch(`/api/v1/notifications/${s.items[0].id}/read`).set(bearer(admin))).status).toBe(404);
  expect((await api().patch(`/api/v1/notifications/${s.items[0].id}/read`).set(bearer(member))).status).toBe(204);
  expect((await inbox(member, "?unread=true")).items).toHaveLength(1);
  expect((await api().patch("/api/v1/notifications/read-all").set(bearer(member))).body.updated).toBe(1);
  expect((await inbox(member)).unreadCount).toBe(0);
});
