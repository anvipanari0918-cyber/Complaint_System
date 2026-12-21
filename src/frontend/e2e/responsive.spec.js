// Phone-sized checks (Pixel 7 viewport): no sideways scrolling, working menu and form.
import { test, expect } from "@playwright/test";
import { loginAs, USERS } from "./helpers";

async function expectNoSidewaysScroll(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const [label, who, path] of [
  ["landing", null, "/"],
  ["login", null, "/login"],
  ["student portal", null, "/student"],
  ["staff portal", null, "/staff"],
  ["admin login", null, "/admin"],
  ["student overview", USERS.student, "/app/student"],
  ["new complaint", USERS.student, "/app/complaints/new"],
  ["staff queue", USERS.warden, "/app/staff"],
  ["admin overview", USERS.admin, "/app/admin"],
  ["categories", USERS.admin, "/app/admin/categories"],
  ["reports", USERS.admin, "/app/admin/reports?period=all"],
  ["forgot password", null, "/forgot-password"],
]) {
  test(`${label} fits the phone screen`, async ({ page }) => {
    if (who) await loginAs(page, who);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expectNoSidewaysScroll(page);
  });
}

test("the mobile menu opens, navigates and closes", async ({ page }) => {
  await loginAs(page, USERS.student);
  await page.goto("/app/student");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator("#mobile-menu").getByRole("link", { name: "My complaints" }).click();
  await expect(page).toHaveURL(/\/app\/complaints$/);
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});
