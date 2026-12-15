// Smoke test for a deployed CampusVoice site (Phase 7). Uses only the real UI.
//   node scripts/smoke-live.js <site address> <admin email> <admin password>
// Needs REQUIRE_EMAIL_VERIFICATION=false on the site, or a student account that is already confirmed
// (pass it as STUDENT_EMAIL / STUDENT_PASSWORD). It creates one test student and one test complaint,
// both marked [SMOKE TEST], so run it on a fresh site or remove them afterwards.
// Fails on any browser console error, including blocked requests (Content-Security-Policy).
import { chromium } from "@playwright/test";

const [base, adminEmail, adminPassword] = process.argv.slice(2);
if (!base || !adminEmail || !adminPassword) {
  console.error("Usage: node scripts/smoke-live.js <site address> <admin email> <admin password>");
  process.exit(2);
}
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const stamp = Date.now().toString(36);
const student = {
  email: process.env.STUDENT_EMAIL || `smoke.${stamp}@example.com`,
  password: process.env.STUDENT_PASSWORD || "Smoke2027check",
};

const browser = await chromium.launch();
const problems = [];
const steps = [];
async function step(name, fn) {
  const t = Date.now();
  await fn();
  steps.push(`ok   ${name} (${Date.now() - t} ms)`);
}
function watch(page) {
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
}

try {
  const ctx = await browser.newContext({ acceptDownloads: true });
  const page = await ctx.newPage();
  watch(page);
  let code;

  await step("landing page loads", async () => {
    await page.goto(base);
    await page.getByRole("heading", { level: 1 }).waitFor();
  });
  if (!process.env.STUDENT_EMAIL) {
    await step("student registers", async () => {
      await page.goto(`${base}/register`);
      await page.getByLabel("Full name").fill("[SMOKE TEST] Student");
      await page.getByLabel(/email/i).fill(student.email);
      await page.getByLabel("Roll number").fill(`SMOKE-${stamp}`);
      await page.getByLabel("Department").fill("Testing");
      await page.getByLabel("Password").fill(student.password);
      await page.getByRole("button", { name: "Create account" }).click();
      await page.waitForURL(/\/student/);
    });
  } else {
    await step("student logs in", async () => {
      await page.goto(`${base}/login`);
      await page.getByLabel(/email/i).fill(student.email);
      await page.getByLabel("Password").fill(student.password);
      await page.getByRole("button", { name: /log in/i }).click();
      await page.waitForURL(/\/student/);
    });
  }
  await step("student submits a complaint with a photo", async () => {
    await page.getByRole("link", { name: "Raise a complaint" }).first().click();
    await page.getByLabel("Category").selectOption({ label: "Other" });
    await page.getByLabel("Title").fill("[SMOKE TEST] Deployment check");
    await page.getByLabel("Description").fill("Automatic check that the live site accepts complaints. Safe to delete.");
    await page.locator('input[type="file"]').setInputFiles({ name: "check.png", mimeType: "image/png", buffer: PNG });
    await page.getByRole("button", { name: "Submit complaint" }).click();
    await page.getByRole("heading", { name: "Thank you. It is on record." }).waitFor();
    code = (await page.locator("#tracking-id").textContent()).trim();
  });
  await step("student downloads the attachment", async () => {
    await page.getByRole("link", { name: "Track this complaint" }).click();
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download.*check\.png/ }).click()]);
    if ((await dl.failure()) !== null) throw new Error("attachment download failed");
  });

  const admin = await (await browser.newContext({ acceptDownloads: true })).newPage();
  watch(admin);
  await step("admin logs in and finds the complaint", async () => {
    await admin.goto(`${base}/login`);
    await admin.getByLabel(/email/i).fill(adminEmail);
    await admin.getByLabel("Password").fill(adminPassword);
    await admin.getByRole("button", { name: /log in/i }).click();
    await admin.waitForURL(/\/admin/);
    await admin.goto(`${base}/app/complaints/${code}`);
    await admin.getByRole("heading", { level: 1, name: "[SMOKE TEST] Deployment check" }).waitFor();
  });
  await step("admin downloads CSV and PDF reports", async () => {
    await admin.goto(`${base}/app/admin/reports`);
    for (const label of ["Download CSV", "Download PDF"]) {
      const [dl] = await Promise.all([admin.waitForEvent("download"), admin.getByRole("button", { name: label }).click()]);
      if ((await dl.failure()) !== null) throw new Error(`${label} failed`);
    }
  });
  await step("page reload on a deep link still works", async () => {
    await admin.reload();
    await admin.getByRole("button", { name: "Download CSV" }).waitFor();
  });
  console.log(steps.join("\n"));
  console.log(`complaint ${code}`);
} catch (e) {
  console.log(steps.join("\n"));
  console.error(`FAIL ${e.message.split("\n")[0]}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else if (!process.exitCode) {
  console.log("No console errors. Smoke test passed.");
}
