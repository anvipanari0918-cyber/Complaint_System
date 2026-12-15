// Page load timing for NFR-3 ("pages load in under 3 seconds"), measured in a real browser (report §6.6).
//   node scripts/page-timing.js <site address> <student email> <student password> [output.json]
// Each page is opened 5 times in a fresh browser (empty cache), on the plain connection and on a
// throttled "slow 4G" connection. Reports the median time until the page's main heading is shown,
// the browser's load event, and the bytes transferred.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const [base, email, password, out] = process.argv.slice(2);
if (!base || !email || !password) {
  console.error("Usage: node scripts/page-timing.js <site address> <student email> <student password> [output.json]");
  process.exit(2);
}
const RUNS = 5;
// Throttling values in the style of browser developer tools ("slow 4G"): 150 ms latency, 1.6 Mbit/s down, 750 kbit/s up.
const NETWORKS = {
  unthrottled: null,
  "slow 4G": { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
};
const PAGES = [
  { name: "Landing page", path: "/", login: false },
  { name: "Log in", path: "/login", login: false },
  { name: "Student dashboard", path: "/app/student", login: true },
  { name: "My complaints", path: "/app/complaints", login: true },
  { name: "New complaint form", path: "/app/complaints/new", login: true },
];
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const browser = await chromium.launch();
// A logged-in session token, so dashboard pages can be opened directly.
const tokenRes = await fetch(`${base.replace(/\/$/, "")}/api/v1/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const { token } = await tokenRes.json();
if (!token) throw new Error("Login failed");
const tokenKey = "cv_token"; // same key as src/lib/api.js

const results = [];
for (const [netName, net] of Object.entries(NETWORKS)) {
  for (const pg of PAGES) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const ctx = await browser.newContext();
      if (pg.login) await ctx.addInitScript(([k, t]) => localStorage.setItem(k, t), [tokenKey, token]);
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      if (net) await cdp.send("Network.emulateNetworkConditions", net);
      let bytes = 0;
      cdp.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
      const t0 = Date.now();
      await page.goto(base.replace(/\/$/, "") + pg.path, { waitUntil: "load" });
      const loadMs = Date.now() - t0;
      await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 30000 });
      const contentMs = Date.now() - t0;
      if (pg.login && !page.url().includes(pg.path)) throw new Error(`${pg.name}: redirected to ${page.url()}`);
      runs.push({ loadMs, contentMs, bytes });
      await ctx.close();
    }
    const row = {
      network: netName,
      page: pg.name,
      medianContentMs: median(runs.map((r) => r.contentMs)),
      worstContentMs: Math.max(...runs.map((r) => r.contentMs)),
      medianLoadMs: median(runs.map((r) => r.loadMs)),
      kilobytes: Math.round(median(runs.map((r) => r.bytes)) / 1024),
    };
    results.push(row);
    console.log(`${netName.padEnd(12)} ${pg.name.padEnd(20)} content ${String(row.medianContentMs).padStart(5)} ms (worst ${row.worstContentMs})  load ${row.medianLoadMs} ms  ${row.kilobytes} KB`);
  }
}
await browser.close();
if (out) fs.writeFileSync(out, JSON.stringify({ date: new Date().toISOString(), target: base, runsPerPage: RUNS, results }, null, 2) + "\n");
