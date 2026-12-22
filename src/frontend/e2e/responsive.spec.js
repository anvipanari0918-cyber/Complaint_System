// Phone-sized checks (Pixel 7 viewport): no sideways scrolling, working menu and form.
import { test, expect } from "@playwright/test";
import { loginAs, USERS } from "./helpers";

// Compares with the device's own width, not window.innerWidth: content that sticks out makes a phone
// browser widen its layout viewport, and innerWidth then grows with it.
async function expectNoSidewaysScroll(page) {
  const screen = page.viewportSize().width;
  const { scroll, inner } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
  expect(scroll).toBeLessThanOrEqual(screen);
  expect(inner).toBeLessThanOrEqual(screen);
}

for (const [label, who, path] of [
  ["landing", null, "/"],
  ["login", null, "/login"],
  ["student portal", null, "/student"],
  ["admin login", null, "/admin"],
  ["student overview", USERS.student, "/app/student"],
  ["new complaint", USERS.student, "/app/complaints/new"],
  ["admin overview", USERS.admin, "/app/admin"],
  ["categories", USERS.admin, "/app/admin/categories"],
  ["people", USERS.admin, "/app/admin/users"],
  ["complaint list", USERS.admin, "/app/complaints"],
  ["complaint detail", USERS.member, `/app/complaints/CV-${new Date().getFullYear()}-000001`],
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
