// Scores the user acceptance test results (report §6.5): node uat/score.js uat/results.csv
// Column names are listed in uat/questionnaire.md. Prints, from the real answers only:
//  - the System Usability Scale (SUS) score of each participant and the average (target 70, NFR-1);
//  - pass rates for every task;
//  - the median and slowest time for task S2, submitting a complaint (target under 120 s, NFR-1);
//  - every comment, by participant code.
// SUS scoring (Brooke, 1996): odd statements score (answer - 1), even statements (5 - answer);
// the sum of the ten is multiplied by 2.5, giving 0 to 100.
const fs = require("node:fs");

const file = process.argv[2];
if (!file) {
  console.error("Usage: node uat/score.js <results.csv>");
  process.exit(2);
}

// Small CSV reader: commas, double-quoted fields, "" inside quotes, CRLF or LF line ends.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  const [header, ...body] = rows;
  const keys = header.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

const people = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
if (!people.length) {
  console.error("No rows found.");
  process.exit(1);
}

const problems = [];
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

// SUS
const sus = [];
for (const p of people) {
  const answers = Array.from({ length: 10 }, (_, i) => Number(p[`sus${i + 1}`]));
  if (answers.some((a) => !Number.isInteger(a) || a < 1 || a > 5)) {
    problems.push(`${p.code || "?"}: SUS answers missing or not 1-5, left out of the SUS score`);
    continue;
  }
  const raw = answers.reduce((sum, a, i) => sum + (i % 2 === 0 ? a - 1 : 5 - a), 0);
  sus.push({ code: p.code, role: p.role, score: raw * 2.5 });
}

console.log(`Participants: ${people.length}`);
const byRole = people.reduce((m, p) => m.set(p.role || "?", (m.get(p.role || "?") || 0) + 1), new Map());
for (const [role, n] of byRole) console.log(`  ${role}: ${n}`);

console.log("\nSystem Usability Scale (0-100; target 70 or above, NFR-1)");
for (const s of sus) console.log(`  ${s.code.padEnd(5)} ${String(s.role).padEnd(8)} ${s.score.toFixed(1)}`);
if (sus.length) {
  const mean = sus.reduce((a, s) => a + s.score, 0) / sus.length;
  console.log(`  Average of ${sus.length}: ${mean.toFixed(1)}  (median ${median(sus.map((s) => s.score)).toFixed(1)}, lowest ${Math.min(...sus.map((s) => s.score)).toFixed(1)}, highest ${Math.max(...sus.map((s) => s.score)).toFixed(1)})`);
  console.log(`  Target met: ${mean >= 70 ? "yes" : "no"}`);
}

console.log("\nTask success (people who passed / people who tried)");
const TASKS = ["s1", "s2", "s3", "s4", "s5", "s6", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"]; // no staff role since 2026-12-21
for (const t of TASKS) {
  const tried = people.filter((p) => ["pass", "fail"].includes((p[t] || "").toLowerCase()));
  const odd = people.filter((p) => p[t] && !["pass", "fail"].includes(p[t].toLowerCase()));
  for (const p of odd) problems.push(`${p.code}: task ${t.toUpperCase()} is "${p[t]}" (expected pass or fail)`);
  if (!tried.length) continue;
  const passed = tried.filter((p) => p[t].toLowerCase() === "pass").length;
  console.log(`  ${t.toUpperCase().padEnd(3)} ${passed}/${tried.length} (${Math.round((100 * passed) / tried.length)}%)`);
}

const times = people.filter((p) => (p.s2 || "").toLowerCase() === "pass" && p.s2_seconds !== "").map((p) => Number(p.s2_seconds));
if (times.some((t) => !Number.isFinite(t) || t <= 0)) problems.push("Some s2_seconds values are not positive numbers");
const good = times.filter((t) => Number.isFinite(t) && t > 0);
if (good.length) {
  console.log("\nTask S2, submitting a complaint (target under 120 s, NFR-1)");
  console.log(`  Timed: ${good.length}  median ${median(good)} s  slowest ${Math.max(...good)} s  under 120 s: ${good.filter((t) => t < 120).length}/${good.length}`);
}

for (const [col, title] of [["liked", "Liked most"], ["confusing", "Confusing or annoying"], ["missing", "Missing"]]) {
  const said = people.filter((p) => p[col]);
  if (!said.length) continue;
  console.log(`\n${title}`);
  for (const p of said) console.log(`  ${p.code}: ${p[col]}`);
}

if (problems.length) {
  console.log("\nCheck these rows:");
  for (const m of problems) console.log(`  ${m}`);
}
