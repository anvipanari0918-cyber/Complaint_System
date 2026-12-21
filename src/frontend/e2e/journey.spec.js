// End-to-end journeys through the browser (Milestone M5).
import { test, expect } from "@playwright/test";
import { loginAs, USERS, PNG, latestMail, linkIn, expectAccessible } from "./helpers";

test.describe.configure({ mode: "serial" });

let code;
const REMARK = "Plumber replaced the valve on the second floor; water supply is back.";

test("a student registers, confirms their email, raises a complaint with a photo and gets a tracking ID", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Raise a complaint" }).first().click();
  await expect(page).toHaveURL(/\/register$/);

  await page.getByLabel("Full name").fill("Asha Kulkarni");
  await page.getByLabel("College email").fill("asha.e2e@college.edu");
  await page.getByLabel("Roll number").fill("E2E-001");
  await page.getByLabel("Department").fill("Computer Engineering");
  await page.getByLabel("Password").fill("Secret123");
  await page.getByRole("button", { name: "Create account" }).click();

  // FR-1: the account works only after the emailed link is opened.
  await expect(page.getByRole("heading", { name: "One more step." })).toBeVisible();
  await expect(page.getByText("asha.e2e@college.edu")).toBeVisible();
  const mail = await latestMail("asha.e2e@college.edu", { subject: /Confirm/ });
  await page.goto(linkIn(mail));
  await expect(page.getByRole("heading", { name: /Asha\./ })).toBeVisible();

  await page.getByRole("link", { name: "Raise a complaint" }).first().click();
  await page.getByLabel("Category").selectOption({ label: "Hostel" });
  await page.getByLabel("Title").fill("Water cooler on 3rd floor leaking");
  await page.getByLabel("Description").fill("The water cooler near room 312 has been leaking onto the floor for two days.");
  await page.locator('input[type="file"]').setInputFiles({ name: "leak.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("button", { name: "Remove leak.png" })).toBeVisible();
  await page.getByRole("button", { name: "Submit complaint" }).click();

  await expect(page.getByRole("heading", { name: "Thank you. It is on record." })).toBeVisible();
  code = (await page.locator("#tracking-id").textContent()).trim();
  expect(code).toMatch(/^CV-\d{4}-\d{6}$/);

  await page.getByRole("link", { name: "Track this complaint" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Water cooler on 3rd floor leaking" })).toBeVisible();
  await expect(page.getByText("Under review").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Download.*leak\.png/ })).toBeVisible();
});

test("the grievance cell member for Hostel finds it in their queue and resolves it (FR-17, FR-18)", async ({ page }) => {
  await loginAs(page, USERS.member);
  await page.goto("/app/admin");
  await expect(page.getByRole("heading", { name: "Your queue", exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Water cooler on 3rd floor leaking/ }).first().click();

  await page.getByLabel("New status").selectOption({ label: "In progress" });
  await page.getByRole("button", { name: "Move to In progress" }).click();
  await expect(page.getByRole("status")).toContainText("Status changed to In progress");

  await page.getByLabel("New status").selectOption({ label: "Resolved" });
  const save = page.getByRole("button", { name: "Mark as resolved" });
  await page.getByLabel("Remark for the student").fill("Fixed.");
  await expect(save).toBeDisabled(); // BR-6: remark too short
  await page.getByLabel("Remark for the student").fill(REMARK);
  await save.click();
  await expect(page.getByText(REMARK)).toBeVisible();
});

test("the student is notified and sees the resolution on the timeline", async ({ page }) => {
  await page.goto("/student");
  await page.getByLabel("College email").fill("asha.e2e@college.edu");
  await page.getByLabel("Password").fill("Secret123");
  await page.getByRole("button", { name: "Log in" }).click();

  const bell = page.getByRole("button", { name: /Notifications, \d+ unread/ });
  await expect(bell).toBeVisible();
  await bell.click();
  await page.getByRole("region", { name: "Notifications" }).getByRole("button", { name: new RegExp(`${code} is now Resolved`) }).click();
  await expect(page).toHaveURL(new RegExp(`/app/complaints/${code}$`));
  await expect(page.getByText(REMARK)).toBeVisible();
  await expect(page.getByRole("button", { name: "Reopen complaint" })).toBeVisible(); // FR-15
});

test("anonymous complaints never show the student's name to the grievance cell", async ({ page, browser }) => {
  await loginAs(page, USERS.student);
  await page.goto("/app/complaints/new");
  await page.getByLabel("Category").selectOption({ label: "Hostel" });
  await page.getByLabel("Title").fill("Seniors demanding money in hostel");
  await page.getByLabel("Description").fill("Two seniors have been asking first-year students for money every evening.");
  await page.getByLabel("Raise anonymously").check();
  await page.getByRole("button", { name: "Submit complaint" }).click();
  const anonCode = (await page.locator("#tracking-id").textContent()).trim();

  const staff = await browser.newPage();
  await loginAs(staff, USERS.member);
  await staff.goto(`/app/complaints/${anonCode}`);
  await expect(staff.getByText("Anonymous student").first()).toBeVisible();
  await expect(staff.getByText("Test Student 1")).toHaveCount(0);
  await staff.close();
});

test("the grievance cell moves a complaint filed elsewhere to the ragging category (FR-34, BR-4)", async ({ page, browser }) => {
  await loginAs(page, USERS.student);
  await page.goto("/app/complaints/new");
  await page.getByLabel("Category").selectOption({ label: "Hostel" });
  await page.getByLabel("Title").fill("Seniors make us stand outside at night");
  await page.getByLabel("Description").fill("Every night two seniors make first-year students stand in the corridor for an hour.");
  await page.getByRole("button", { name: "Submit complaint" }).click();
  const code = (await page.locator("#tracking-id").textContent()).trim();

  const staff = await browser.newPage();
  await loginAs(staff, USERS.member);
  await staff.goto(`/app/complaints/${code}`);
  await staff.getByText("This is ragging or harassment").click();
  await staff.getByLabel("What makes it ragging or harassment?").fill("Seniors forcing juniors to stand at night is ragging.");
  await staff.getByRole("button", { name: "Move to the grievance cell" }).click();
  await expect(staff.getByRole("status")).toContainText("Moved to the grievance cell");
  await staff.close();

  await page.goto(`/app/complaints/${code}`);
  await expect(page.getByText("Ragging/Harassment").first()).toBeVisible();
  await expect(page.getByText("Moved to the grievance cell").first()).toBeVisible();
});

test("rejecting a complaint asks for confirmation first", async ({ page, browser }) => {
  await loginAs(page, USERS.student);
  await page.goto("/app/complaints/new");
  await page.getByLabel("Category").selectOption({ label: "Hostel" });
  await page.getByLabel("Title").fill("Common room television remote missing");
  await page.getByLabel("Description").fill("The remote for the common room television has been missing for two weeks now.");
  await page.getByRole("button", { name: "Submit complaint" }).click();
  const code = (await page.locator("#tracking-id").textContent()).trim();

  const staff = await browser.newPage();
  await loginAs(staff, USERS.member);
  await staff.goto(`/app/complaints/${code}`);
  await staff.getByLabel("New status").selectOption({ label: "Rejected" });
  await staff.getByLabel("Remark for the student").fill("The remote is not hostel property; please ask the student council.");
  await staff.getByRole("button", { name: "Reject complaint" }).click();
  await expect(staff.getByText(/Reject this complaint\?/)).toBeVisible();
  await staff.getByRole("button", { name: "Keep it open" }).click();
  await expect(staff.getByText(/Reject this complaint\?/)).toHaveCount(0);
  await staff.getByRole("button", { name: "Reject complaint" }).click();
  await staff.getByRole("button", { name: "Yes, reject it" }).click();
  await expect(staff.getByRole("status")).toContainText("Rejected");
  await staff.close();
});

test("the grievance cell assigns a complaint that has no owner to one of its members (FR-22)", async ({ page }) => {
  await loginAs(page, USERS.admin);
  await page.goto("/app/admin");
  await expect(page.getByRole("heading", { name: "Waiting for a person" })).toBeVisible();
  await page.getByRole("link", { name: /Notice board not updated/ }).first().click();
  await page.getByLabel("Assign to").selectOption({ label: "Test Grievance Cell Member (Hostel) · Grievance Cell" });
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Assigned to Test Grievance Cell Member (Hostel)");
  await expect(page.getByText("Under review").first()).toBeVisible();
});

test("a student cannot open someone else's complaint", async ({ page }) => {
  await loginAs(page, USERS.student);
  await page.goto(`/app/complaints/${code}`);
  await expect(page.getByRole("heading", { name: "Complaint not found" })).toBeVisible();
});

test("the student rates the resolution, and the rating reaches the grievance cell and reports (FR-14)", async ({ page, browser }) => {
  await page.goto("/student");
  await page.getByLabel("College email").fill("asha.e2e@college.edu");
  await page.getByLabel("Password").fill("Secret123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/app\/student$/);
  await page.goto(`/app/complaints/${code}`);

  const feedback = page.getByRole("region", { name: "How did we do?" });
  await expect(feedback).toBeVisible();
  await expectAccessible(page, "Complaint detail with rating form");
  await feedback.getByText("4", { exact: true }).click();
  await expect(feedback.getByText("4 out of 5 · Good")).toBeVisible();
  await feedback.getByLabel("Anything to add?").fill("Fixed the same day. Thank you.");
  await feedback.getByRole("button", { name: "Submit rating" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Thank you for your rating" })).toBeVisible();
  await expect(feedback.getByText("Your rating", { exact: true })).toBeVisible();
  await expect(feedback.getByRole("button", { name: "Change your rating" })).toBeVisible();

  const warden = await browser.newPage();
  await loginAs(warden, USERS.member);
  await warden.goto(`/app/complaints/${code}`);
  await expect(warden.getByText("Student's rating")).toBeVisible();
  await expect(warden.getByText("“Fixed the same day. Thank you.”")).toBeVisible();
  await warden.close();
});

test("the grievance cell reads the reports and downloads the CSV and PDF (FR-30, FR-32)", async ({ page }) => {
  await loginAs(page, USERS.admin);
  await page.goto("/app/admin");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Reports" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Reports" })).toBeVisible();
  await page.getByLabel("Period").selectOption({ label: "All time" });
  await expect(page).toHaveURL(/period=all/);

  const figures = page.getByRole("region", { name: "Key figures" });
  await expect(figures.getByText("Average rating")).toBeVisible();
  await expect(figures.getByText("4/5")).toBeVisible();
  await expect(page.getByRole("list", { name: "Complaints by category" }).getByRole("listitem", { name: /^Hostel: / })).toBeVisible();

  await page.getByRole("region", { name: "By category" }).getByText("Show as a table").click();
  await expect(page.getByRole("table", { name: "Complaints by category" }).getByRole("rowheader", { name: "Hostel" })).toBeVisible();

  const [csv] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(csv.suggestedFilename()).toMatch(/^campusvoice-complaints-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = (await (await csv.createReadStream()).toArray()).join("");
  expect(text).toContain(code);
  expect(text).toContain("Water cooler on 3rd floor leaking");

  const [pdf] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download PDF" }).click()]);
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/);
});

test("the admin changes the deadlines for new complaints (FR-24)", async ({ page }) => {
  await loginAs(page, USERS.admin);
  await page.goto("/app/admin/categories");
  const deadlines = page.getByRole("region", { name: "Deadlines" });
  await deadlines.getByLabel("High priority").fill("5");
  await deadlines.getByRole("button", { name: "Save deadlines" }).click();
  await expect(deadlines.getByText(/no longer than Medium/).first()).toBeVisible();
  await deadlines.getByLabel("High priority").fill("2");
  await deadlines.getByRole("button", { name: "Save deadlines" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Deadlines saved" })).toBeVisible();
});

test("a student who forgot the password resets it from the emailed link (FR-4)", async ({ page }) => {
  await page.goto("/student");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  // Wait for the new page: the login page has a field with the same label.
  await expect(page.getByRole("heading", { level: 1, name: "Forgot your password?" })).toBeVisible();
  await page.getByLabel("College email").fill("asha.e2e@college.edu");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/a reset link is on its way/)).toBeVisible();

  const mail = await latestMail("asha.e2e@college.edu", { subject: /Reset/ });
  await page.goto(linkIn(mail));
  await page.getByLabel(/^New password/).fill("Fresh2027");
  await page.getByLabel("Repeat the new password").fill("Fresh2027");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByRole("heading", { name: "Password changed." })).toBeVisible();

  await page.getByRole("link", { name: "Log in" }).click();
  await page.getByRole("link", { name: "Student Login" }).click();
  await expect(page.getByRole("heading", { name: "Raise and track your complaints." })).toBeVisible();
  await page.getByLabel("College email").fill("asha.e2e@college.edu");
  await page.getByLabel("Password").fill("Fresh2027");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/app\/student$/);
});
