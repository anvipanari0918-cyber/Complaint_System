// Separate student and staff portals (FR-3): each has its own page and login, and every
// account lands on the dashboard for its own role, whichever portal it used.
import { test, expect } from "@playwright/test";
import { loginAs, USERS, TEST_PASSWORD } from "./helpers";

async function logInOn(page, path, email, emailLabel) {
  await page.goto(path);
  await page.getByLabel(emailLabel).fill(email);
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("the home page offers a student portal and a staff portal (FR-3)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Student portal/ }).first().click();
  await expect(page.getByRole("heading", { name: "Raise and track your complaints." })).toBeVisible();
  await page.getByRole("link", { name: "Faculty or staff? Go to the staff portal" }).click();
  await expect(page.getByRole("heading", { name: "Complaints sent to you." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create a student account" })).toHaveCount(0);
});

test("a student logs in on the student portal and reaches the complaint pages (FR-3)", async ({ page }) => {
  await logInOn(page, "/student", USERS.student, "College email");
  await expect(page).toHaveURL(/\/app\/student$/);
  await expect(page.getByRole("link", { name: "Raise a complaint" }).first()).toBeVisible();
});

test("a staff member logs in on the staff portal and reaches their queue (FR-3, FR-17)", async ({ page }) => {
  await logInOn(page, "/staff", USERS.warden, "Staff email");
  await expect(page).toHaveURL(/\/app\/staff$/);
  await expect(page.getByRole("heading", { name: "Your queue", exact: true })).toBeVisible();
});

test("an account always lands on its own role's pages, whichever portal it used (FR-3)", async ({ page }) => {
  await logInOn(page, "/student", USERS.warden, "College email");
  await expect(page).toHaveURL(/\/app\/staff$/);
});

test("a logged-in user who opens a portal goes straight to their dashboard", async ({ page }) => {
  await loginAs(page, USERS.student);
  await page.goto("/staff");
  await expect(page).toHaveURL(/\/app\/student$/);
});
