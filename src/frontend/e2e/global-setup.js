// Prepares the TEST database before the browser tests: apply migrations, clear, seed.
// The reset script refuses any database except campusvoice_test.
import { execSync } from "node:child_process";
import { readFileSync, rmSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../backend");

function testDatabaseUrl() {
  const line = readFileSync(path.join(backend, ".env.test"), "utf8")
    .split("\n")
    .find((l) => l.startsWith("DATABASE_URL="));
  return line.slice("DATABASE_URL=".length).replace(/^"|"$/g, "");
}

export default async function globalSetup() {
  const env = { ...process.env, NODE_ENV: "test", DATABASE_URL: testDatabaseUrl() };
  if (!/\/campusvoice_test(\?|$)/.test(env.DATABASE_URL)) throw new Error("E2E tests must use campusvoice_test");
  const run = (cmd) => execSync(cmd, { cwd: backend, env, stdio: "pipe" });
  run("npx prisma migrate deploy");
  run("node scripts/reset-test-db.js");
  run("node prisma/test-seed.js");
  const mailDir = path.resolve(backend, "../frontend/test-mail");
  rmSync(mailDir, { recursive: true, force: true });
  mkdirSync(mailDir, { recursive: true });
}
