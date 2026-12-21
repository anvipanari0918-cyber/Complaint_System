// Scheduled jobs: escalation (FR-28, BR-2, BR-3), deadline reminders (FR-29), auto-close (BR-7).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint } = require("./helpers");
const { escalateOverdue } = require("../src/jobs/escalation");
const { remindDueSoon } = require("../src/jobs/reminders");
const { closeResolved } = require("../src/jobs/autoClose");

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const REMARK = "Replaced the faulty regulator; fan works now.";
let student, member, admin, cat;

const setDue = (code, msFromNow) => prisma.complaint.update({ where: { code }, data: { dueAt: new Date(Date.now() + msFromNow) } });
const detail = async (u, code) => (await api().get(`/api/v1/complaints/${code}`).set(bearer(u))).body.complaint;
const notes = (userId, type) => prisma.notification.findMany({ where: { userId, type } });

beforeEach(async () => {
  await resetDb();
  [student, member, admin] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN"), makeUser("ADMIN")]);
  cat = await makeCategory({ staffId: member.id });
});
afterAll(() => prisma.$disconnect());

describe("escalation job (FR-28)", () => {
  test("escalates overdue complaints with a system history entry and notifies student, member and admins", async () => {
    const late = await fileComplaint(student, cat.id, { title: "Leaking tap in washroom" });
    const onTime = await fileComplaint(student, cat.id);
    await setDue(late.code, -HOUR);

    expect(await escalateOverdue()).toEqual({ escalated: 1 });

    const c = await detail(admin, late.code);
    expect(c.status).toBe("ESCALATED");
    const last = c.timeline.at(-1);
    expect(last).toMatchObject({ from: "UNDER_REVIEW", to: "ESCALATED", by: { role: "SYSTEM" } });
    expect(last.remark).toMatch(/Deadline passed/);
    expect((await detail(admin, onTime.code)).status).toBe("UNDER_REVIEW");

    expect(await notes(student.id, "ESCALATED")).toHaveLength(1);
    expect(await notes(member.id, "ESCALATED")).toHaveLength(1);
    const [forAdmin] = await notes(admin.id, "ESCALATED");
    expect(forAdmin.message).toContain("Leaking tap in washroom");
  });

  test("running twice escalates once; closed and finished complaints are never escalated", async () => {
    const a = await fileComplaint(student, cat.id);
    const b = await fileComplaint(student, cat.id);
    await api().patch(`/api/v1/complaints/${b.code}/status`).set(bearer(member)).send({ status: "IN_PROGRESS" });
    await api().patch(`/api/v1/complaints/${b.code}/status`).set(bearer(member)).send({ status: "RESOLVED", remark: REMARK });
    await setDue(a.code, -DAY);
    await setDue(b.code, -DAY);

    expect(await escalateOverdue()).toEqual({ escalated: 1 });
    expect(await escalateOverdue()).toEqual({ escalated: 0 });
    expect((await detail(admin, b.code)).status).toBe("RESOLVED");
    expect(await prisma.statusHistory.count({ where: { toStatus: "ESCALATED" } })).toBe(1);
  });

  test("an unassigned overdue complaint is escalated too", async () => {
    const manual = await makeCategory();
    const c = await fileComplaint(student, manual.id);
    await setDue(c.code, -HOUR);
    expect(await escalateOverdue()).toEqual({ escalated: 1 });
    expect((await detail(admin, c.code)).status).toBe("ESCALATED");
  });

  test("when the admin takes an escalated complaint back into work it gets a new deadline (BR-3)", async () => {
    const c = await fileComplaint(student, cat.id);
    await setDue(c.code, -HOUR);
    await escalateOverdue();
    const res = await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(admin)).send({ status: "IN_PROGRESS" });
    expect(res.status).toBe(200);
    expect(new Date(res.body.complaint.dueAt).getTime()).toBeGreaterThan(Date.now() + 4 * DAY); // Medium: 5 days
    expect(await escalateOverdue()).toEqual({ escalated: 0 });
  });

  test("the grievance cell can resolve an escalated complaint; the student cannot change its status", async () => {
    const c = await fileComplaint(student, cat.id);
    await setDue(c.code, -HOUR);
    await escalateOverdue();
    expect((await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(student)).send({ status: "RESOLVED", remark: REMARK })).status).toBe(403);
    const res = await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "RESOLVED", remark: REMARK });
    expect(res.status).toBe(200);
  });
});

describe("deadline reminder job (FR-29)", () => {
  test("reminds the assigned grievance cell member once about complaints due within 24 hours", async () => {
    const soon = await fileComplaint(student, cat.id, { title: "Projector not working" });
    const later = await fileComplaint(student, cat.id);
    await setDue(soon.code, 5 * HOUR);
    await setDue(later.code, 3 * DAY);

    expect(await remindDueSoon()).toEqual({ reminded: 1 });
    expect(await remindDueSoon()).toEqual({ reminded: 0 });
    const [n] = await notes(member.id, "DEADLINE_REMINDER");
    expect(n.message).toMatch(new RegExp(`${soon.code} is due within 24 hours`));
    expect(await notes(student.id, "DEADLINE_REMINDER")).toHaveLength(0);
  });

  test("no reminder for overdue, unassigned or finished complaints", async () => {
    const manual = await makeCategory();
    const unassigned = await fileComplaint(student, manual.id);
    const overdue = await fileComplaint(student, cat.id);
    await setDue(unassigned.code, 2 * HOUR);
    await setDue(overdue.code, -HOUR);
    expect(await remindDueSoon()).toEqual({ reminded: 0 });
  });
});

describe("auto-close job (BR-7)", () => {
  async function resolved(daysAgo) {
    const c = await fileComplaint(student, cat.id);
    await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "IN_PROGRESS" });
    await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "RESOLVED", remark: REMARK });
    await prisma.complaint.update({ where: { code: c.code }, data: { resolvedAt: new Date(Date.now() - daysAgo * DAY) } });
    return c;
  }

  test("closes complaints resolved more than 7 days ago; they can then no longer be reopened", async () => {
    const old = await resolved(8);
    const recent = await resolved(3);
    expect(await closeResolved()).toEqual({ closed: 1 });
    expect(await closeResolved()).toEqual({ closed: 0 });
    expect((await detail(student, old.code)).closedAt).not.toBeNull();
    expect((await detail(student, recent.code)).closedAt).toBeNull();

    const res = await api().post(`/api/v1/complaints/${old.code}/reopen`).set(bearer(student)).send({ reason: "The fan stopped again after two days." });
    expect(res.status).toBe(409);
  });
});
