// Production mode: the API server also serves the built web app (Phase 7, deployment).
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");

let app;
let dir;

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "cv-static-"));
  fs.mkdirSync(path.join(dir, "assets"));
  fs.writeFileSync(path.join(dir, "index.html"), "<!doctype html><title>CampusVoice</title>");
  fs.writeFileSync(path.join(dir, "assets", "app-abc123.js"), "console.log('CampusVoice');\n".repeat(200));
  jest.isolateModules(() => {
    require("../src/config").staticDir = dir;
    app = require("../src/app");
  });
});

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

test("page addresses get index.html so the React router can show them", async () => {
  for (const url of ["/", "/login", "/student/complaints/CV-2026-0001"]) {
    const res = await request(app).get(url);
    expect(res.status).toBe(200);
    expect(res.text).toContain("CampusVoice");
    expect(res.headers["cache-control"]).toBe("no-cache");
  }
});

test("built files are cached for a year", async () => {
  const res = await request(app).get("/assets/app-abc123.js");
  expect(res.status).toBe(200);
  expect(res.headers["cache-control"]).toContain("immutable");
});

test("files are sent gzip-compressed to browsers that accept it (NFR-3)", async () => {
  const res = await request(app).get("/assets/app-abc123.js").set("Accept-Encoding", "gzip");
  expect(res.headers["content-encoding"]).toBe("gzip");
});

test("API paths still answer with JSON, including unknown ones", async () => {
  expect((await request(app).get("/api/v1/health")).body).toEqual({ status: "ok" });
  const missing = await request(app).get("/api/v1/nothing-here");
  expect(missing.status).toBe(404);
  expect(missing.body.error.code).toBe("NOT_FOUND");
});
