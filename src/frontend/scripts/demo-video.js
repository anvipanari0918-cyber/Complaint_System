// Records a demo video of CampusVoice: a student raises a complaint, the hostel warden resolves it,
// the student rates it, and the grievance cell opens the reports (report Phase 8, viva demo).
//
// Needs the backend (npm run dev in src/backend, development database with the demo seed) and the
// frontend (npm run dev, http://localhost:5173) running. Creates one new "[DEMO]" complaint.
//
//   node scripts/demo-video.js [site] [output folder]
//
// Writes a .webm video into the output folder (default: ./demo-video). Convert with ffmpeg if needed.
import { chromium } from "playwright";
import { mkdirSync, readdirSync, renameSync } from "node:fs";
import path from "node:path";

const SITE = process.argv[2] || "http://localhost:5173";
const OUT = path.resolve(process.argv[3] || "demo-video");
const PASSWORD = process.env.SEED_PASSWORD || "Demo@12345";
const DOMAIN = "demo.campusvoice.test";
const TITLE = "[DEMO] Ceiling fan not working in room 214";

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
});
const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);

// A caption bar at the bottom of the page, so the video explains itself without narration.
async function caption(text) {
  await page.evaluate((t) => {
    let bar = document.getElementById("demo-caption");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "demo-caption";
      bar.setAttribute("aria-hidden", "true");
      bar.style.cssText =
        "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:900px;" +
        "background:#172B46;color:#F7FAF8;font:600 18px Inter,Arial,sans-serif;padding:12px 24px;" +
        "border-radius:999px;box-shadow:0 8px 24px rgba(23,43,70,.25);pointer-events:none;text-align:center";
      document.body.appendChild(bar);
    }
    bar.textContent = t;
  }, text);
  await pause(1800);
}

async function slowType(locator, text) {
  await locator.click();
  await locator.pressSequentially(text, { delay: 25 });
}

async function logIn(email, heading) {
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${SITE}/login`);
  await page.getByRole("heading", { level: 1 }).first().waitFor();
  await slowType(page.getByLabel("College email"), email);
  await slowType(page.getByLabel("Password"), PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("heading", heading).first().waitFor();
  await pause(800);
}

// 1. Landing page
await page.goto(SITE);
await page.getByRole("heading", { level: 1 }).first().waitFor();
await caption("CampusVoice: every complaint recorded, routed, tracked and answered");
await page.mouse.wheel(0, 700);
await pause(1500);
await page.mouse.wheel(0, -700);

// 2. Student raises a complaint
await logIn(`student1@${DOMAIN}`, { level: 1 });
await caption("A student logs in and sees their complaints");
await page.getByRole("link", { name: "Raise a complaint" }).first().click();
await page.getByLabel("Title").waitFor();
await caption("Raising a complaint: category, title, description, location");
await page.getByLabel("Category").selectOption({ label: "Hostel" });
await slowType(page.getByLabel("Title"), TITLE);
await slowType(page.getByLabel("Description"), "The ceiling fan in room 214, Block A, stopped working two days ago. It is very hot at night.");
await slowType(page.getByLabel("Location"), "Block A, room 214");
await pause(600);
await page.getByRole("button", { name: "Submit complaint" }).click();
await page.getByRole("heading", { name: "Thank you. It is on record." }).waitFor();
await caption("The complaint gets a tracking ID and goes to the hostel warden");
await page.getByRole("link", { name: "Track this complaint" }).click();
await page.getByRole("heading", { level: 1, name: TITLE }).waitFor();
const code = page.url().split("/").pop();
await caption(`Complaint ${code}: progress bar and timeline`);

// 3. Warden works on it
await logIn(`warden@${DOMAIN}`, { name: "Your queue", exact: true });
await caption("The hostel warden sees it in their queue, with its deadline");
await page.getByRole("link", { name: new RegExp(TITLE.replace(/[[\]]/g, "\\$&")) }).first().click();
await page.getByLabel("New status").waitFor();
await caption("The warden moves it to In progress; the student is notified");
await page.getByLabel("New status").selectOption({ label: "In progress" });
await page.getByRole("button", { name: "Update status" }).click();
await page.getByRole("status").filter({ hasText: "Status changed" }).first().waitFor();
await pause(1000);
await caption("Resolving needs a remark that explains the outcome");
await page.getByLabel("New status").selectOption({ label: "Resolved" });
await slowType(page.getByLabel("Remark for the student"), "The electrician replaced the fan regulator this morning. The fan works now.");
await page.getByRole("button", { name: "Update status" }).click();
await page.getByText("The electrician replaced the fan regulator").first().waitFor();
await pause(1200);

// 4. Student is notified and rates the resolution
await logIn(`student1@${DOMAIN}`, { level: 1 });
await caption("Back as the student: a new notification");
const bell = page.getByRole("button", { name: /Notifications, \d+ unread/ });
await bell.click();
await pause(1200);
await page.getByRole("region", { name: "Notifications" })
  .getByRole("button", { name: new RegExp(`${code} is now Resolved`) }).click();
await page.getByRole("heading", { level: 1, name: TITLE }).waitFor();
await caption("The timeline shows every change and the warden's remark");
await page.getByText("How did we do?").scrollIntoViewIfNeeded();
await caption("The student rates how the complaint was handled");
await page.getByText("5 out of 5, Excellent").click({ force: true });
await page.getByRole("button", { name: "Submit rating" }).click();
await page.getByText("Thank you for your rating").first().waitFor();
await pause(1200);

// 5. Grievance cell
await logIn(`admin@${DOMAIN}`, { level: 1 });
await caption("The grievance cell sees open, overdue and escalated complaints");
await pause(800);
await page.goto(`${SITE}/app/admin/reports`);
await page.getByRole("heading", { level: 1 }).first().waitFor();
await caption("Reports by category, status, month and rating, as CSV or PDF");
await page.mouse.wheel(0, 600);
await pause(2000);
await caption("CampusVoice · demonstration data");
await pause(1500);

const video = page.video();
await context.close();
await browser.close();
const target = path.join(OUT, "campusvoice-demo.webm");
renameSync(await video.path(), target);
console.log(JSON.stringify({ video: target, complaint: code, files: readdirSync(OUT) }));
