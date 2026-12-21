import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

const API = "http://localhost:4100/api/v1";
export const TEST_PASSWORD = "Test@12345";
export const USERS = {
  student: "student1@test.campusvoice.test",
  member: "warden@test.campusvoice.test", // grievance cell member (admin) responsible for Hostel
  admin: "admin@test.campusvoice.test",
};

// Logs in through the API and stores the token, which is faster than the login form.
export async function loginAs(page, email, password = TEST_PASSWORD) {
  const res = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const { token } = await res.json();
  await page.addInitScript((t) => localStorage.setItem("cv_token", t), token);
}

// A real 1x1 PNG.
export const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

// Runs axe (WCAG 2.0/2.1 A and AA rules) and fails on serious or critical problems.
export async function expectAccessible(page, label) {
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-visible")));
  await page.waitForTimeout(800); // let entrance animations finish so colours are final
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = results.violations.filter((v) => ["serious", "critical"].includes(v.impact));
  const summary = serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} element(s) — ${v.nodes[0]?.target.join(" ")}`);
  expect(summary, `${label}: accessibility problems`).toEqual([]);
  return results;
}

// Emails written by the test API (MAIL_TRANSPORT=file). Returns the newest one sent to `to`,
// waiting up to 5 seconds for it.
const MAIL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../test-mail");
export async function latestMail(to, { subject } = {}) {
  for (let i = 0; i < 50; i++) {
    const mails = readdirSync(MAIL_DIR)
      .sort()
      .map((f) => JSON.parse(readFileSync(path.join(MAIL_DIR, f), "utf8")))
      .filter((m) => m.to === to && (!subject || subject.test(m.subject)));
    if (mails.length) return mails.at(-1);
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`No email to ${to}`);
}

// The app link in an email, as a path (/verify-email?token=…) for page.goto.
export function linkIn(mail) {
  const url = new URL(mail.text.match(/https?:\/\/\S+/)[0]);
  return url.pathname + url.search;
}
