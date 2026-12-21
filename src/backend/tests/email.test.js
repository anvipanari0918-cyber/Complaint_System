// Email: notification emails (FR-26, FR-27, BR-5), email verification (FR-1), password reset (FR-4).
const { api, prisma, resetDb, makeUser, makeCategory, bearer, fileComplaint, PASSWORD } = require("./helpers");
const config = require("../src/config");
const mailer = require("../src/services/mailer");
const { sendPendingEmails } = require("../src/jobs/emails");

const { outbox } = mailer;
const linkToken = (mail) => new URL(mail.text.match(/https?:\/\/\S+/)[0]).searchParams.get("token");
const mailsTo = (email) => outbox.filter((m) => m.to === email);
const quiet = { error: () => {} };

beforeEach(async () => {
  await resetDb();
  outbox.length = 0;
  config.requireEmailVerification = false;
});
afterAll(() => prisma.$disconnect());

describe("notification emails (FR-26, FR-27)", () => {
  test("each notification is emailed once to its recipient, with a link to the complaint", async () => {
    const [student, member] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN")]);
    const cat = await makeCategory({ staffId: member.id });
    const c = await fileComplaint(student, cat.id, { title: "Water cooler broken" });
    await api().patch(`/api/v1/complaints/${c.code}/status`).set(bearer(member)).send({ status: "IN_PROGRESS" });

    expect(await sendPendingEmails()).toEqual({ sent: 2, failed: 0 });
    expect(await sendPendingEmails()).toEqual({ sent: 0, failed: 0 });

    const [toMember] = mailsTo(member.email);
    expect(toMember.subject).toContain(c.code);
    expect(toMember.text).toContain("Water cooler broken");
    const [toStudent] = mailsTo(student.email);
    expect(toStudent.subject).toMatch(/is now In progress/);
    expect(toStudent.text).toContain(`${config.appUrl}/app/complaints/${c.code}`);
    expect(await prisma.notification.count({ where: { emailSentAt: null } })).toBe(0);
  });

  test("emails about an anonymous complaint never name the student (BR-5)", async () => {
    const [student, member] = await Promise.all([makeUser("STUDENT", { name: "Riya Kulkarni" }), makeUser("ADMIN")]);
    const cat = await makeCategory({ staffId: member.id });
    await fileComplaint(student, cat.id, { isAnonymous: true });
    await sendPendingEmails();
    const [mail] = mailsTo(member.email);
    expect(mail.text + mail.html + mail.subject).not.toContain("Riya");
    expect(mail.text).not.toContain(student.email);
  });

  test("deactivated users get no email; old notifications are skipped", async () => {
    const [student, member] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN")]);
    const cat = await makeCategory({ staffId: member.id });
    await fileComplaint(student, cat.id);
    await prisma.user.update({ where: { id: member.id }, data: { isActive: false } });
    expect(await sendPendingEmails()).toEqual({ sent: 0, failed: 0 });

    await prisma.user.update({ where: { id: member.id }, data: { isActive: true } });
    await prisma.notification.updateMany({ data: { createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) } });
    expect(await sendPendingEmails()).toEqual({ sent: 0, failed: 0 });
  });

  test("a failed send is retried on the next run", async () => {
    const [student, member] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN")]);
    const cat = await makeCategory({ staffId: member.id });
    await fileComplaint(student, cat.id);
    const spy = jest.spyOn(mailer, "sendMail").mockRejectedValueOnce(new Error("SMTP down"));
    expect(await sendPendingEmails(new Date(), { logger: quiet })).toEqual({ sent: 0, failed: 1 });
    spy.mockRestore();
    expect(await sendPendingEmails()).toEqual({ sent: 1, failed: 0 });
  });
});

describe("email verification (FR-1)", () => {
  const newStudent = { name: "Asha Patil", email: "asha@college.edu", rollNo: "22CS101", department: "Computer Engineering", password: "Campus2027" };

  test("a new student must confirm their email; the link logs them in and works once", async () => {
    config.requireEmailVerification = true;
    const reg = await api().post("/api/v1/auth/register").send(newStudent);
    expect(reg.status).toBe(201);
    expect(reg.body).toMatchObject({ verificationRequired: true });
    expect(reg.body.token).toBeUndefined();

    const login = await api().post("/api/v1/auth/login").send({ email: newStudent.email, password: newStudent.password });
    expect(login.status).toBe(403);
    expect(login.body.error.code).toBe("EMAIL_NOT_VERIFIED");

    const [mail] = mailsTo(newStudent.email);
    expect(mail.subject).toMatch(/Confirm/);
    const token = linkToken(mail);
    const verify = await api().post("/api/v1/auth/verify-email").send({ token });
    expect(verify.status).toBe(200);
    expect(verify.body.token).toBeTruthy();
    expect((await api().post("/api/v1/auth/login").send({ email: newStudent.email, password: newStudent.password })).status).toBe(200);

    const again = await api().post("/api/v1/auth/verify-email").send({ token });
    expect(again.status).toBe(400);
    expect(again.body.error.code).toBe("INVALID_TOKEN");
  });

  test("a resent link replaces the old one; the answer is the same for unknown emails", async () => {
    config.requireEmailVerification = true;
    await api().post("/api/v1/auth/register").send(newStudent);
    const first = linkToken(mailsTo(newStudent.email)[0]);
    const resend = await api().post("/api/v1/auth/resend-verification").send({ email: newStudent.email });
    expect(resend.status).toBe(202);
    const second = linkToken(mailsTo(newStudent.email)[1]);

    expect((await api().post("/api/v1/auth/verify-email").send({ token: first })).status).toBe(400);
    expect((await api().post("/api/v1/auth/verify-email").send({ token: second })).status).toBe(200);

    const unknown = await api().post("/api/v1/auth/resend-verification").send({ email: "nobody@college.edu" });
    expect(unknown.status).toBe(202);
    expect(unknown.body).toEqual(resend.body);
    expect(mailsTo("nobody@college.edu")).toHaveLength(0);
  });

  test("an expired link is refused", async () => {
    config.requireEmailVerification = true;
    await api().post("/api/v1/auth/register").send(newStudent);
    await prisma.authToken.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const res = await api().post("/api/v1/auth/verify-email").send({ token: linkToken(mailsTo(newStudent.email)[0]) });
    expect(res.status).toBe(400);
  });
});

describe("password reset (FR-4)", () => {
  test("the emailed link sets a new password once", async () => {
    const user = await makeUser("STUDENT");
    const ask = await api().post("/api/v1/auth/forgot-password").send({ email: user.email });
    expect(ask.status).toBe(202);
    const [mail] = mailsTo(user.email);
    expect(mail.subject).toMatch(/Reset/);
    const token = linkToken(mail);

    const weak = await api().post("/api/v1/auth/reset-password").send({ token, password: "short" });
    expect(weak.status).toBe(400);
    const reset = await api().post("/api/v1/auth/reset-password").send({ token, password: "NewPass2027" });
    expect(reset.status).toBe(204);

    expect((await api().post("/api/v1/auth/login").send({ email: user.email, password: PASSWORD })).status).toBe(401);
    expect((await api().post("/api/v1/auth/login").send({ email: user.email, password: "NewPass2027" })).status).toBe(200);
    expect((await api().post("/api/v1/auth/reset-password").send({ token, password: "Another2027" })).status).toBe(400);
  });

  test("a password reset signs out every open session (NFR-4)", async () => {
    const user = await makeUser("STUDENT");
    expect((await api().get("/api/v1/me").set(bearer(user))).status).toBe(200);
    await api().post("/api/v1/auth/forgot-password").send({ email: user.email });
    const token = linkToken(mailsTo(user.email)[0]);
    expect((await api().post("/api/v1/auth/reset-password").send({ token, password: "NewPass2027" })).status).toBe(204);
    expect((await api().get("/api/v1/me").set(bearer(user))).status).toBe(401);
  });

  test("the answer does not reveal whether an account exists; deactivated accounts get no link", async () => {
    const user = await makeUser("ADMIN", { isActive: false });
    const a = await api().post("/api/v1/auth/forgot-password").send({ email: user.email });
    const b = await api().post("/api/v1/auth/forgot-password").send({ email: "nobody@college.edu" });
    expect(a.status).toBe(202);
    expect(a.body).toEqual(b.body);
    expect(outbox).toHaveLength(0);
  });

  test("only a hash of the token is stored", async () => {
    const user = await makeUser("STUDENT");
    await api().post("/api/v1/auth/forgot-password").send({ email: user.email });
    const token = linkToken(mailsTo(user.email)[0]);
    const row = await prisma.authToken.findFirst({ where: { userId: user.id } });
    expect(row.tokenHash).not.toContain(token);
    expect(row.tokenHash).toHaveLength(64);
  });
});
