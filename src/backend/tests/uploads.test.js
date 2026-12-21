// Attachments: type and size checks, storage and protected download (FR-7, NFR-6).
const fs = require("node:fs");
const config = require("../src/config");
const { api, prisma, resetDb, makeUser, makeCategory, bearer } = require("./helpers");

// A real 1x1 PNG and a minimal PDF header.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

let student, member, other, cat;
beforeEach(async () => {
  await resetDb();
  [student, member, other] = await Promise.all([makeUser("STUDENT"), makeUser("ADMIN"), makeUser("STUDENT")]);
  cat = await makeCategory({ staffId: member.id });
});
afterAll(() => prisma.$disconnect());

const base = (u) =>
  api()
    .post("/api/v1/complaints")
    .set(bearer(u))
    .field("categoryId", String(cat.id))
    .field("title", "Water leak in corridor")
    .field("description", "Water is leaking from the ceiling near room 101.");

const filesOnDisk = () => fs.readdirSync(config.uploadDir);

test("stores valid JPG/PNG/PDF files under random names", async () => {
  const res = await base(student)
    .attach("attachments", PNG, { filename: "leak.png", contentType: "image/png" })
    .attach("attachments", PDF, { filename: "letter.pdf", contentType: "application/pdf" });
  expect(res.status).toBe(201);
  expect(res.body.complaint.attachments.map((a) => a.fileName)).toEqual(["leak.png", "letter.pdf"]);
  const stored = filesOnDisk();
  expect(stored).toHaveLength(2);
  expect(stored.every((n) => /^[0-9a-f]{32}\.(png|pdf)$/.test(n))).toBe(true);
});

test("rejects a file whose content does not match its type, and deletes it", async () => {
  const res = await base(student).attach("attachments", Buffer.from("<script>alert(1)</script>"), { filename: "photo.png", contentType: "image/png" });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("UNSUPPORTED_FILE_TYPE");
  await new Promise((r) => setTimeout(r, 100)); // file removal is asynchronous
  expect(filesOnDisk()).toHaveLength(0);
  expect(await prisma.complaint.count()).toBe(0);
});

test("rejects other file types", async () => {
  const res = await base(student).attach("attachments", Buffer.from("MZ"), { filename: "virus.exe", contentType: "application/octet-stream" });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("UNSUPPORTED_FILE_TYPE");
});

test("rejects files over 5 MB with 413", async () => {
  const big = Buffer.concat([PNG, Buffer.alloc(config.maxAttachmentBytes)]);
  const res = await base(student).attach("attachments", big, { filename: "big.png", contentType: "image/png" });
  expect(res.status).toBe(413);
  expect(res.body.error.code).toBe("FILE_TOO_LARGE");
});

test("rejects more than 3 files", async () => {
  let req = base(student);
  for (let i = 0; i < 4; i++) req = req.attach("attachments", PNG, { filename: `p${i}.png`, contentType: "image/png" });
  const res = await req;
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("TOO_MANY_FILES");
  await new Promise((r) => setTimeout(r, 100));
  expect(filesOnDisk()).toHaveLength(0);
});

test("download works for the owner and the grievance cell, 404 for other students", async () => {
  const res = await base(student).attach("attachments", PNG, { filename: "leak.png", contentType: "image/png" });
  const id = res.body.complaint.attachments[0].id;
  for (const u of [student, member]) {
    const dl = await api().get(`/api/v1/attachments/${id}`).set(bearer(u)).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on("data", (c) => chunks.push(c));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });
    expect(dl.status).toBe(200);
    expect(dl.headers["content-type"]).toMatch(/image\/png/);
    expect(dl.headers["content-disposition"]).toMatch(/^attachment; filename="?leak\.png"?$/);
    expect(Buffer.compare(dl.body, PNG)).toBe(0);
  }
  expect((await api().get(`/api/v1/attachments/${id}`).set(bearer(other))).status).toBe(404);
  expect((await api().get(`/api/v1/attachments/${id}`)).status).toBe(401);
  expect((await api().get("/api/v1/attachments/abc").set(bearer(student))).status).toBe(404);
});
