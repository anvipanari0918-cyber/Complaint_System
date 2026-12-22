// Login pages (FR-3): /login offers two buttons, Student Login and Admin Login; each login page
// accepts only its own role and points every other account to its own login. There is no staff login.
import { test, expect } from "@playwright/test";
import { loginAs, USERS, TEST_PASSWORD } from "./helpers";

async function logInOn(page, path, email, emailLabel) {
  await page.goto(path);
  await page.getByLabel(emailLabel).fill(email);
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("the login page offers only Student Login and Admin Login (FR-3)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "Log in", exact: true })).toBeVisible();
  const student = page.getByRole("link", { name: "Student Login" });
  const admin = page.getByRole("link", { name: "Admin Login" });
  await expect(student).toBeVisible();
  await expect(admin).toBeVisible();
  // Balanced: both buttons are the same size.
  const [a, b] = [await student.boundingBox(), await admin.boundingBox()];
  expect(Math.abs(a.width - b.width)).toBeLessThan(2);
  expect(Math.abs(a.height - b.height)).toBeLessThan(2);

  await student.click();
  await expect(page.getByRole("heading", { name: "Student Login" })).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Admin Login" }).click();
  await expect(page.getByRole("heading", { name: "Admin Login" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Create/ })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole("link", { name: /Staff/ })).toHaveCount(0);
});

test("the home page offers Student Login and Admin Login, and nothing for staff (FR-3)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /staff/i })).toHaveCount(0);
  await page.locator("#portals").getByRole("link", { name: "Admin Login" }).click();
  await expect(page.getByRole("heading", { name: "Admin Login" })).toBeVisible();
  await page.goBack();
  await page.locator("#portals").getByRole("link", { name: "Student Login" }).click();
  await expect(page.getByRole("heading", { name: "Student Login" })).toBeVisible();
});

test("a student logs in on Student Login and reaches the complaint pages (FR-3)", async ({ page }) => {
  await logInOn(page, "/student", USERS.student, "College email");
  await expect(page).toHaveURL(/\/app\/student$/);
  await expect(page.getByRole("link", { name: "Raise a complaint" }).first()).toBeVisible();
});

test("the admin logs in on Admin Login and reaches the admin overview (FR-3)", async ({ page }) => {
  await logInOn(page, "/admin", USERS.admin, "Admin email");
  await expect(page).toHaveURL(/\/app\/admin$/);
});

test("a grievance cell member logs in on Admin Login and sees their own queue (FR-3, FR-17)", async ({ page }) => {
  await logInOn(page, "/admin", USERS.member, "Admin email");
  await expect(page).toHaveURL(/\/app\/admin$/);
  const queue = page.getByRole("region", { name: "Your queue" });
  await expect(page.getByRole("heading", { name: "Your queue", exact: true })).toBeVisible();
  await expect(queue.getByRole("link", { name: /No water in Block B/ })).toBeVisible();
});

test("the staff login page no longer exists", async ({ page }) => {
  await page.goto("/staff");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("Admin Login refuses a student account and points to Student Login (FR-3)", async ({ page }) => {
  await logInOn(page, "/admin", USERS.student, "Admin email");
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("This account cannot log in here.");
  await expect(page).toHaveURL(/\/admin$/);
  // Not logged in: the admin pages and the student pages both ask for a login.
  await page.goto("/app/student");
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/admin");
  await page.getByLabel("Admin email").fill(USERS.student);
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("alert").getByRole("link", { name: "Student Login" }).click();
  await expect(page.getByRole("heading", { name: "Student Login" })).toBeVisible();
});

test("Student Login refuses the admin account and points to Admin Login (FR-3)", async ({ page }) => {
  await logInOn(page, "/student", USERS.admin, "College email");
  await expect(page.getByRole("alert").getByRole("link", { name: "Admin Login" })).toBeVisible();
  await expect(page).toHaveURL(/\/student$/);
});

test("after choosing a login, a visitor still lands on the page they first asked for", async ({ page }) => {
  await page.goto("/app/admin/reports");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("link", { name: "Admin Login" }).click();
  await page.getByLabel("Admin email").fill(USERS.admin);
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/app\/admin\/reports$/);
});

test("a logged-in user who opens a login page goes straight to their dashboard", async ({ page }) => {
  await loginAs(page, USERS.student);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/app\/student$/);
});
