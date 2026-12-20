// Runs CampusVoice on your own computer (Windows, macOS or Linux).
// Start it with run_campusvoice.bat (Windows) or ./run_campusvoice.sh (macOS/Linux).
//
// First run: asks for your MySQL login and the first grievance-cell admin, writes src/backend/.env,
// installs packages, creates the database tables, categories and deadlines.
// Every run: applies any new database changes, then starts the API (port 4000) and the
// web app (port 5173) and opens http://localhost:5173 in your browser. Press Ctrl+C to stop.
//
// It never deletes data and never adds sample users or complaints.
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backend = path.join(root, "src", "backend");
const frontend = path.join(root, "src", "frontend");
const envFile = path.join(backend, ".env");
const isWin = process.platform === "win32";

const say = (msg = "") => console.log(msg);
const fail = (msg) => {
  console.error(`\n  Problem: ${msg}\n`);
  process.exit(1);
};

// Runs a command and stops with a clear message if it fails.
function run(cmd, args, cwd, extraEnv = {}) {
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: isWin, env: { ...process.env, ...extraEnv } });
  if (r.status !== 0) fail(`"${cmd} ${args.join(" ")}" failed in ${path.relative(root, cwd) || "."} (see the messages above).`);
}

// Reads answers line by line (also works when answers are piped in).
async function ask(lines, question, fallback = "") {
  process.stdout.write(fallback ? `  ${question} [${fallback}]: ` : `  ${question}: `);
  const { value, done } = await lines.next();
  if (done) fail("no answer given. Run this again in a terminal window.");
  return value.trim() || fallback;
}

// 1. Node.js version
const major = Number(process.versions.node.split(".")[0]);
if (major < 22) fail(`CampusVoice needs Node.js 22 or newer; you have ${process.versions.node}. Install the LTS version from https://nodejs.org and run this again.`);

say("\n=== CampusVoice: local run ===\n");

// 2. First-time settings (.env)
const firstRun = !existsSync(envFile);
let admin = null;
if (firstRun) {
  say("First run: a few questions. Press Enter to accept the value in [brackets].\n");
  say("MySQL 8 must be installed and running (https://dev.mysql.com/downloads/installer/ on Windows).");
  say("Use the MySQL user you created when installing it, usually root.\n");
  const rl = createInterface({ input: process.stdin, terminal: false });
  const lines = rl[Symbol.asyncIterator]();
  const host = await ask(lines, "MySQL host", "localhost");
  const port = await ask(lines, "MySQL port", "3306");
  const user = await ask(lines, "MySQL user", "root");
  const pass = await ask(lines, "MySQL password (shown as you type)");
  const db = await ask(lines, "Database name (created for you)", "campusvoice");
  say("\nThe first grievance-cell admin (you log in with this; add staff from the app):");
  const email = await ask(lines, "Admin email");
  const name = await ask(lines, "Admin name", "Grievance Cell");
  const pw = await ask(lines, "Admin password (at least 8 characters, a letter and a number)");
  rl.close();
  if (!email || !pw) fail("an admin email and password are needed. Run this again.");
  admin = { ADMIN_EMAIL: email, ADMIN_NAME: name, ADMIN_PASSWORD: pw };

  const url = `mysql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${db}`;
  let env = readFileSync(path.join(backend, ".env.example"), "utf8");
  const set = (key, value) => {
    env = env.replace(new RegExp(`^${key}=.*$`, "m"), `${key}=${value}`);
  };
  set("DATABASE_URL", `"${url}"`);
  set("JWT_SECRET", `"${randomBytes(48).toString("hex")}"`);
  // No mail server on a laptop: emails are saved as files in src/backend/tmp-mail, so new
  // students can log in straight away instead of needing to open a confirmation email.
  set("REQUIRE_EMAIL_VERIFICATION", "false");
  writeFileSync(envFile, env);
  say(`\nSaved your settings in src/backend/.env (private: never share or commit it).`);
} else {
  say("Using your settings in src/backend/.env (delete that file to answer the questions again).");
}

// 3. Packages
for (const [dir, label] of [
  [backend, "API"],
  [frontend, "web app"],
]) {
  if (!existsSync(path.join(dir, "node_modules"))) {
    say(`\nInstalling packages for the ${label} (first time only, a few minutes)...`);
    run("npm", ["install", "--no-audit", "--no-fund"], dir);
  }
}

// 4. Database tables (safe to repeat: only applies changes that are new)
say("\nPreparing the database...");
run("npx", ["prisma", "migrate", "deploy"], backend);
run("npx", ["prisma", "generate"], backend);

// 5. Categories, deadlines and the first admin (never changes existing rows)
run("node", ["scripts/setup-production.js"], backend, admin || {});

// 6. Start the API and the web app
say("\nStarting CampusVoice. Press Ctrl+C in this window to stop it.\n");
const procs = [
  spawn("npm", ["run", "dev"], { cwd: backend, stdio: "inherit", shell: isWin }),
  spawn("npm", ["run", "dev", "--", "--port", "5173", "--strictPort"], { cwd: frontend, stdio: "inherit", shell: isWin }),
];
const stop = () => {
  for (const p of procs) if (!p.killed) p.kill();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const p of procs) p.on("exit", (code) => code && code !== 0 && fail("one part stopped unexpectedly (see the messages above). Is port 4000 or 5173 already in use?"));

// Open the browser once the web app answers.
const appUrl = "http://localhost:5173";
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 1000));
  try {
    await fetch(appUrl);
    say(`\n  CampusVoice is running at ${appUrl}\n`);
    const opener = isWin ? ["cmd", ["/c", "start", "", appUrl]] : process.platform === "darwin" ? ["open", [appUrl]] : ["xdg-open", [appUrl]];
    spawn(opener[0], opener[1], { stdio: "ignore", detached: true }).on("error", () => {});
    break;
  } catch {
    // not up yet
  }
}
