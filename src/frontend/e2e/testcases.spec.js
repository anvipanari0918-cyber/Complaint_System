// Test cases of report §6.4 that earlier ran only against the API, now through the user interface (Phase 7).
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect } from "@playwright/test";
import { loginAs, USERS, TEST_PASSWORD } from "./helpers";

test.describe.configure({ mode: "serial" });

const backend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../backend");
// Runs a small script in the backend against the TEST database (NODE_ENV=test reads .env.test).
const inBackend = (code) => execFileSync("node", ["-e", code], { cwd: backend, env: { ...process.env, NODE_ENV: "test" }, encoding: "utf8" });

async function openForm(page) {
  await loginAs(page, USERS.student);
  await page.goto("/app/complaints/new");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("TC-2: a complaint without a category is refused with a clear message", async ({ page }) => {
  await openForm(page);
  await page.getByLabel("Title").fill("Fan in the reading room is broken");
  await page.getByLabel("Description").fill("The ceiling fan in the reading room has stopped working since Monday.");
  await page.getByRole("button", { name: "Submit complaint" }).click();
  const category = page.getByLabel("Category");
  await expect(category).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText(/choose a category/i).last()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Thank you. It is on record." })).toHaveCount(0);
});

test("TC-9: files that are not JPG, PNG or PDF are refused, also when only the name is changed", async ({ page }) => {
  await openForm(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await expect(page.getByText("notes.txt: only JPG, PNG and PDF files can be attached.")).toBeVisible();

  // A text file renamed to .png passes the browser check, so the server must catch it (NFR-6).
  await page.getByLabel("Category").selectOption({ label: "Library" });
  await page.getByLabel("Title").fill("Fake photo upload check");
  await page.getByLabel("Description").fill("This complaint carries a text file that pretends to be a PNG image.");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("this is not an image") });
  await page.getByRole("button", { name: "Submit complaint" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /photo\.png|file/i }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Thank you. It is on record." })).toHaveCount(0);
});

test("TC-4: a complaint past its deadline is escalated and shows up for the grievance cell", async ({ page }) => {
  // A fresh complaint, made overdue, then the daily escalation job is run (FR-28, BR-3).
  const API = "http://localhost:4100/api/v1";
  const { token } = await (await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: USERS.student, password: TEST_PASSWORD }) })).json();
  const { categories } = await (await fetch(`${API}/categories`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const library = categories.find((c) => c.name === "Library");
  const created = await fetch(`${API}/complaints`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ categoryId: library.id, title: "Reference section lights flicker", description: "The tube lights in the reference section flicker all day and give headaches." }),
  });
  const { complaint } = await created.json();
  inBackend(`
    const prisma = require("./src/db");
    prisma.complaint.update({ where: { code: "${complaint.code}" }, data: { dueAt: new Date(Date.now() - 3600e3) } }).finally(() => prisma.$disconnect());`);
  execFileSync("node", ["scripts/run-job.js", "escalation"], { cwd: backend, env: { ...process.env, NODE_ENV: "test" } });

  await loginAs(page, USERS.admin);
  await page.goto("/app/admin");
  const escalated = page.getByRole("region", { name: "Escalated" });
  await expect(escalated.getByRole("link", { name: /Reference section lights flicker/ })).toBeVisible();
  await page.goto(`/app/complaints/${complaint.code}`);
  await expect(page.getByText("Escalated").first()).toBeVisible();
});

test("TC-10: changing the password signs out the account's other sessions (NFR-4)", async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await loginAs(other, USERS.warden);
  await other.goto("/app/staff");
  await expect(other.getByRole("heading", { name: "Your queue", exact: true })).toBeVisible();

  // Log in through the form (not loginAs, which would put the old token back on every page load).
  await page.goto("/login");
  await page.getByLabel(/email/i).fill(USERS.warden);
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: /log in/i }).click();
  await expect(page).toHaveURL(/\/app\/staff/);
  await page.goto("/app/profile");
  await page.getByLabel("Current password").fill(TEST_PASSWORD);
  await page.getByLabel("New password").fill("Warden2027new");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByRole("status")).toContainText("Password changed");
  // This session carries on…
  await page.goto("/app/staff");
  await expect(page.getByRole("heading", { name: "Your queue", exact: true })).toBeVisible();
  // …the other one is sent back to the login page.
  await other.reload();
  await expect(other).toHaveURL(/\/login/);

  // Put the test password back for other test files.
  await page.goto("/app/profile");
  await page.getByLabel("Current password").fill("Warden2027new");
  await page.getByLabel("New password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByRole("status")).toContainText("Password changed");
});
