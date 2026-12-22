// Automated accessibility checks (axe-core, WCAG 2.1 A/AA) and keyboard basics.
import { test, expect } from "@playwright/test";
import { loginAs, USERS, expectAccessible } from "./helpers";

const PAGES = [
  ["Landing", null, "/"],
  ["Login", null, "/login"],
  ["Student portal", null, "/student"],
  ["Admin login", null, "/admin"],
  ["Register", null, "/register"],
  ["Student overview", USERS.student, "/app/student"],
  ["New complaint", USERS.student, "/app/complaints/new"],
  ["My complaints", USERS.student, "/app/complaints"],
  ["Complaint detail (student)", USERS.student, "/app/complaints/CV-YEAR-000001"],
  ["Complaint detail (grievance cell)", USERS.member, "/app/complaints/CV-YEAR-000001"],
  ["Admin overview", USERS.admin, "/app/admin"],
  ["People", USERS.admin, "/app/admin/users"],
  ["Categories and deadlines", USERS.admin, "/app/admin/categories"],
  ["Reports", USERS.admin, "/app/admin/reports?period=all"],
  ["Forgot password", null, "/forgot-password"],
  ["Reset password", null, "/reset-password?token=example"],
  ["Email confirmation (bad link)", null, "/verify-email"],
  ["Profile", USERS.student, "/app/profile"],
];

for (const [label, who, path] of PAGES) {
  test(`${label} has no serious accessibility problems`, async ({ page }) => {
    if (who) await loginAs(page, who);
    await page.goto(path.replace("YEAR", String(new Date().getFullYear())));
    await page.waitForLoadState("networkidle");
    await expectAccessible(page, label);
  });
}

test("keyboard users can skip to the content and see where focus is", async ({ page }) => {
  await loginAs(page, USERS.student);
  await page.goto("/app/student");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  const outline = await skip.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).toBe("solid");
});

test("the notification panel opens and closes with the keyboard", async ({ page }) => {
  await loginAs(page, USERS.member);
  await page.goto("/app/admin");
  const bell = page.getByRole("button", { name: /^Notifications/ });
  await bell.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Notifications" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Notifications" })).toHaveCount(0);
  await expect(bell).toBeFocused();
});

test("the home page has no motion or decoration that could distract, and its main button works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".cv-float, .reveal, [class*='Decor']").count()).toBe(0);
  await page.getByRole("link", { name: /^Raise a complaint/ }).first().click();
  await expect(page).toHaveURL(/\/register$/);
});
