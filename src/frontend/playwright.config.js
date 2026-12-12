// Browser tests: npm run test:e2e
// Starts the API on port 4100 against the TEST database (campusvoice_test, reset and seeded in
// e2e/global-setup.js) and the Vite dev server on port 5174. Email verification is on, and
// emails are written to test-mail/ instead of being sent.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

// The test API writes each email as a JSON file here; tests read links from them (e2e/helpers.js).
export const MAIL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "test-mail");

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.js",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:5174", trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }, testIgnore: /responsive/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /responsive/ },
  ],
  webServer: [
    {
      command: "node src/server.js",
      cwd: "../backend",
      env: { NODE_ENV: "test", PORT: "4100", REQUIRE_EMAIL_VERIFICATION: "true", MAIL_TRANSPORT: "file", MAIL_DIR },
      url: "http://localhost:4100/api/v1/health",
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      command: "npx vite --port 5174 --strictPort",
      env: { API_PROXY_TARGET: "http://localhost:4100" },
      url: "http://localhost:5174",
      reuseExistingServer: false,
      timeout: 60000,
    },
  ],
});
