// Runs once before all tests: applies the migrations to the test database (non-destructive),
// so the tests also check that the migrations apply cleanly. Each test file then clears
// its own rows with resetDb() in tests/helpers.js.
const { execSync } = require("node:child_process");
const path = require("node:path");
const dotenv = require("dotenv");

module.exports = async () => {
  const env = dotenv.parse(require("node:fs").readFileSync(path.join(__dirname, "..", ".env.test")));
  if (!/campusvoice_test/.test(env.DATABASE_URL)) throw new Error("Refusing to reset a database that is not campusvoice_test");
  execSync("npx prisma migrate deploy", {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, DATABASE_URL: env.DATABASE_URL, NODE_ENV: "test" },
    stdio: "pipe",
  });
};
