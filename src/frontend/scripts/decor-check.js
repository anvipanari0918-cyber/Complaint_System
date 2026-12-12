import { chromium } from "@playwright/test";
// Checks that no background decoration (components/Decor.jsx) overlaps text, buttons or cards on the
// landing page at five screen widths. Run against a running build: npm run build && npm run preview,
// then: node scripts/decor-check.js [base URL] [screenshot folder]
const BASE = process.argv[2] || "http://localhost:4173";
const OUT = process.argv[3];
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  let failed = false;
  for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-visible")));
    await page.waitForTimeout(1200);
    if (OUT) await page.screenshot({ path: `${OUT}/decor-${w}.png` });
    const res = await page.evaluate(() => {
      const pad = 14; // room for the float drift
      const decor = [...document.querySelectorAll(".cv-float")].filter((e) => getComputedStyle(e).display !== "none");
      const content = [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main button, main figure, main .surface, main dt, main dd, main li")]
        .filter((e) => !e.closest("[aria-hidden='true']"));
      const hits = [];
      for (const d of decor) {
        const r = d.getBoundingClientRect();
        // The glyph box of a big "?" is wider than the mark itself; shrink it to the ink.
        const isQ = d.textContent.trim() === "?";
        const sx = isQ ? r.width * 0.22 : 0, sy = isQ ? r.height * 0.12 : 0;
        const a = { l: r.left + sx - pad, r: r.right - sx + pad, t: r.top + sy - pad, b: r.bottom - sy + pad };
        for (const c of content) {
          const q = c.getBoundingClientRect();
          if (!q.width || !q.height) continue;
          const ix = Math.min(a.r, q.right) - Math.max(a.l, q.left), iy = Math.min(a.b, q.bottom) - Math.max(a.t, q.top);
          if (ix > 0 && iy > 0) hits.push(`${isQ ? "?" : "bubble"}@${Math.round(r.left)},${Math.round(r.top + scrollY)} x ${c.tagName}.${(c.className || "").toString().slice(0, 30)} "${(c.textContent || "").trim().slice(0, 30)}"`);
        }
      }
      return { n: decor.length, hits, overflowX: document.documentElement.scrollWidth > innerWidth };
    });
    console.log(w, "visible decor:", res.n, "overflowX:", res.overflowX);
    res.hits.forEach((x) => console.log("   overlap", x));
    if (res.hits.length || res.overflowX) failed = true;
    await page.close();
  }
  console.log(errors.length ? errors.join("\n") : "no console errors");
  await browser.close();
  if (failed || errors.length) process.exit(1);
})();
