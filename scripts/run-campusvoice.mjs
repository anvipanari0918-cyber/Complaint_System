// Starts CampusVoice on your own computer. Windows: double-click run_campusvoice.bat.
// macOS/Linux: ./run_campusvoice.sh
//
// Steps, each with a clear message if something is missing:
//   1. Node.js 22 or newer
//   2. Settings file src/backend/.env (made from .env.example the first time; you fill in 3 values)
//   3. Ports 4000 and 5173 free (so a second start never disturbs a running copy)
//   4. Packages: installed the first time, and again only when package-lock.json changes
//   5. MySQL reachable
//   6. Database tables (first time), categories, deadlines and the first admin
//   7. Start the API and the website, open http://localhost:5173
// It never deletes data, never prints secret values and never adds sample users or complaints.
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backend = path.join(root, "src", "backend");
const frontend = path.join(root, "src", "frontend");
const envFile = path.join(backend, ".env");
const envShown = path.join("src", "backend", ".env");
const isWin = process.platform === "win32";
const WEB_PORT = 5173;
const PLACEHOLDER = "FILL_IN";

const say = (msg = "") => console.log(msg);
function fail(lines) {
  console.error("\n  ---------------------------------------------------------------");
  for (const l of [].concat(lines).filter((x) => x != null)) console.error(`  ${l}`);
  console.error("  ---------------------------------------------------------------\n");
  process.exit(1);
}

// Runs a command, showing its output. Returns { ok, out } so callers can explain known errors.
function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, { cwd, shell: isWin, encoding: "utf8", env: { ...process.env, ...env } });
  const out = `${r.stdout || ""}${r.stderr || ""}`;
  process.stdout.write(out);
  return { ok: r.status === 0, out };
}

function readEnv() {
  const values = {};
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/);
    if (m) values[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1");
  }
  return values;
}

function portFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => srv.close(() => resolve(true)));
    srv.listen(port);
  });
}

function canConnect(host, port) {
  return new Promise((resolve) => {
    const s = net.connect({ host, port, timeout: 3000 });
    s.once("connect", () => (s.destroy(), resolve(true)));
    s.once("timeout", () => (s.destroy(), resolve(false)));
    s.once("error", () => resolve(false));
  });
}

say("\n=== CampusVoice ===\n");

// 1. Node.js
const major = Number(process.versions.node.split(".")[0]);
if (major < 22) fail([`CampusVoice needs Node.js 22 or newer. You have ${process.versions.node}.`, "Install the LTS version from https://nodejs.org, then run this again."]);
say(`[1/7] Node.js ${process.versions.node}: OK`);

// 2. Settings file
if (!existsSync(envFile)) {
  let env = readFileSync(path.join(backend, ".env.example"), "utf8");
  const set = (key, value) => (env = env.replace(new RegExp(`^${key}=.*$`, "m"), `${key}=${value}`));
  set("DATABASE_URL", `"mysql://root:${PLACEHOLDER}@localhost:3306/campusvoice"`);
  set("JWT_SECRET", `"${randomBytes(48).toString("hex")}"`); // made for you; nothing to fill in
  // A laptop has no mail server: emails are saved as files in src/backend/tmp-mail, and new
  // students can log in without confirming their email first.
  set("REQUIRE_EMAIL_VERIFICATION", "false");
  env += `
# First grievance-cell admin, created on the first start only (you log in with these).
# Password: at least 8 characters with a letter and a number.
ADMIN_EMAIL=${PLACEHOLDER}
ADMIN_NAME="Grievance Cell"
ADMIN_PASSWORD=${PLACEHOLDER}
`;
  writeFileSync(envFile, env);
  if (isWin) spawn("notepad", [envFile], { detached: true, stdio: "ignore" }).on("error", () => {});
  fail([
    `I created your settings file: ${envShown}`,
    isWin ? "It is now open in Notepad. Replace each FILL_IN, save, and close Notepad:" : "Open it in a text editor and replace each FILL_IN:",
    "",
    "  DATABASE_URL    the FILL_IN after 'root:' becomes your MySQL root password",
    "  ADMIN_EMAIL     the email you will log in with as the grievance cell",
    "  ADMIN_PASSWORD  your admin password (8+ characters, a letter and a number)",
    "",
    "JWT_SECRET was generated for you. Then run this file again.",
  ]);
}
const env = readEnv();
if ((env.DATABASE_URL || "").includes(PLACEHOLDER)) fail([`${envShown} still has FILL_IN in DATABASE_URL.`, "Put your MySQL root password there (in place of FILL_IN), save, and run this again."]);
let dbUrl;
try {
  dbUrl = new URL(env.DATABASE_URL);
} catch {
  fail([`DATABASE_URL in ${envShown} is not a valid address.`, 'It should look like: mysql://root:YOUR_PASSWORD@localhost:3306/campusvoice', "If your password has @, : or / in it, change it in MySQL or ask for help."]);
}
say(`[2/7] Settings file ${envShown}: OK`);

// 3. Ports: checked before packages and database, so a second start never disturbs a running copy.
const apiPort = Number(env.PORT || 4000);
for (const [port, what] of [
  [apiPort, "the API"],
  [WEB_PORT, "the website"],
]) {
  if (!(await portFree(port)) || (await canConnect("127.0.0.1", port)) || (await canConnect("::1", port)))
    fail([
      `Port ${port} (${what}) is already in use.`,
      "CampusVoice is probably already running in another window: use that one, or close it first.",
      isWin ? `To see what uses it: netstat -ano | findstr :${port}` : `To see what uses it: lsof -i :${port}`,
    ]);
}
say(`[3/7] Ports ${apiPort} and ${WEB_PORT}: free`);

// 4. Packages: install the first time, and again only when package-lock.json has changed.
for (const [dir, label] of [
  [backend, "API"],
  [frontend, "website"],
]) {
  const lock = path.join(dir, "package-lock.json");
  const stamp = path.join(dir, "node_modules", ".campusvoice-lock-hash");
  const hash = createHash("sha256").update(readFileSync(lock)).digest("hex");
  const current = existsSync(stamp) ? readFileSync(stamp, "utf8").trim() : "";
  if (current !== hash) {
    say(`\nInstalling packages for the ${label}${current ? " (the package list changed)" : " (first time, a few minutes)"}...`);
    if (!run("npm", ["install", "--no-audit", "--no-fund"], dir).ok) fail([`Installing the ${label} packages failed (see the messages above).`, "Check your internet connection and run this again."]);
    writeFileSync(stamp, hash);
  }
}
say("[4/7] Packages: OK");

// 5. MySQL reachable
const dbHost = dbUrl.hostname || "localhost";
const dbPort = Number(dbUrl.port || 3306);
if (!(await canConnect(dbHost, dbPort)))
  fail([
    `MySQL is not answering at ${dbHost}:${dbPort}.`,
    "Is MySQL 8 installed and running?",
    isWin ? "  Check: open 'Services' from the Start menu and look for MySQL80; click Start." : "  Check: start the MySQL service.",
    isWin ? "  Not listed? Open 'MySQL Installer', click Reconfigure next to MySQL Server and finish it." : null,
    "Download: https://dev.mysql.com/downloads/installer/",
  ]);
say(`[5/7] MySQL at ${dbHost}:${dbPort}: OK`);

// 6. Database tables (only new changes are applied), then categories, deadlines and the first admin.
say("\nPreparing the database...");
const migrate = run("npx", ["prisma", "migrate", "deploy"], backend);
if (!migrate.ok) {
  if (/P1000|Authentication failed|Access denied/i.test(migrate.out)) fail([`MySQL refused the login in DATABASE_URL (${envShown}).`, "Check the MySQL user and password there, save, and run this again."]);
  fail("Setting up the database tables failed (see the messages above).");
}
if (!run("npx", ["prisma", "generate"], backend).ok) fail("Preparing the database client failed (see the messages above).");
// Placeholder admin values are passed as empty, so they are never used as a real account.
const adminEnv = {};
for (const k of ["ADMIN_EMAIL", "ADMIN_PASSWORD"]) if ((env[k] || "").includes(PLACEHOLDER)) adminEnv[k] = "";
const setup = run("node", ["scripts/setup-production.js"], backend, adminEnv);
if (!setup.ok) {
  if (/No admin yet/.test(setup.out)) fail([`No admin account yet. Fill in ADMIN_EMAIL and ADMIN_PASSWORD in ${envShown}, save, and run this again.`]);
  if (/ADMIN_PASSWORD/.test(setup.out)) fail([`ADMIN_PASSWORD in ${envShown} is too weak (8+ characters, a letter and a number). Change it and run this again.`]);
  fail("Setting up categories and the admin failed (see the messages above).");
}
say("[6/7] Database: OK");

// 7. Start
say("[7/7] Starting CampusVoice. Keep this window open; press Ctrl+C to stop.\n");
// Each part runs in its own process group (Windows: its own process tree), so stopping the
// launcher stops the API and the website with everything they started.
const start = (dir, args) => spawn("npm", args, { cwd: dir, stdio: "inherit", shell: isWin, detached: !isWin });
const procs = [start(backend, ["run", "dev"]), start(frontend, ["run", "dev", "--", "--port", String(WEB_PORT), "--strictPort"])];
function killTree(p) {
  if (!p.pid || p.exitCode !== null) return;
  if (isWin) spawnSync("taskkill", ["/pid", String(p.pid), "/T", "/F"], { stdio: "ignore" });
  else {
    try {
      process.kill(-p.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
}
let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  say("\nStopping CampusVoice...");
  procs.forEach(killTree);
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
process.on("SIGHUP", stop); // window closed
for (const p of procs)
  p.on("exit", (code) => {
    if (!stopping && code) {
      stopping = true;
      procs.forEach(killTree);
      fail("CampusVoice stopped because of an error (see the messages above).");
    }
  });

const appUrl = `http://localhost:${WEB_PORT}`;
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 1000));
  try {
    await fetch(appUrl);
    await new Promise((r) => setTimeout(r, 2000)); // give the API a moment too
    say(`\n  CampusVoice is running: ${appUrl}  (choose Log in, then Admin Login)\n`);
    const [cmd, args] = isWin ? ["cmd", ["/c", "start", "", appUrl]] : process.platform === "darwin" ? ["open", [appUrl]] : ["xdg-open", [appUrl]];
    spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {});
    break;
  } catch {
    // not up yet
  }
}
