# CampusVoice backend (REST API)

Node.js 22 + Express 5 + Prisma 6 + MySQL. Design: `design/api.md` and report Chapter 4.
Implementation notes: report Chapter 5.

## First-time setup

1. Install Node.js 22 LTS and MySQL 8.
2. Create the databases and a user (MySQL shell as root):

   ```sql
   CREATE DATABASE campusvoice;
   CREATE DATABASE campusvoice_test;
   CREATE USER 'campusvoice'@'localhost' IDENTIFIED BY 'campusvoice_dev';
   GRANT ALL PRIVILEGES ON campusvoice.* TO 'campusvoice'@'localhost';
   GRANT ALL PRIVILEGES ON campusvoice_test.* TO 'campusvoice'@'localhost';
   -- Prisma needs a temporary "shadow" database while creating migrations:
   GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'campusvoice'@'localhost';
   ```

3. In `src/backend/`:

   ```bash
   npm install
   cp .env.example .env        # then set JWT_SECRET to a long random string
   npx prisma migrate deploy   # create the tables
   npm run db:seed             # categories, SLA rules, demo users and demo complaints
   npm run dev                 # http://localhost:4000/api/v1/health
   ```

Optional, for fuller charts on the Reports page: `node scripts/demo-history.js --yes` adds 45
complaints over the previous five months, all marked `[DEMO]`. It runs once, and refuses the test and
production databases.

Demo logins (password `Demo@12345`, set by `SEED_PASSWORD`): `admin@demo.campusvoice.test`,
`warden@demo.campusvoice.test` (and the other staff in `prisma/seed.js`), `student1@demo.campusvoice.test`
to `student3@…`. Demo users and complaints are for trying the app only.

## Email

| `.env` setting | Effect |
| --- | --- |
| `SMTP_URL` | e.g. `smtps://user:pass@smtp.college.edu:465`; when set, emails are really sent |
| `MAIL_TRANSPORT` | `smtp`, `file` (default without `SMTP_URL`: each email is a JSON file in `MAIL_DIR`, default `./tmp-mail`) or `memory` (tests) |
| `MAIL_FROM`, `APP_URL` | Sender address; web-app address used in email links |
| `REQUIRE_EMAIL_VERIFICATION` | `true`: new students must confirm their email before they can log in (FR-1) |

## Scheduled jobs

Started with the server unless `JOBS_ENABLED=false` (always off in tests). Times in `JOB_TIMEZONE`
(default Asia/Kolkata): escalation 06:00 and auto-close 06:15 (both also at start-up), reminders
09:00, emails every minute. Run one by hand:

```bash
node scripts/run-job.js escalation
```

(`auto-close`, `reminders` and `emails` work the same way.)

## Tests

```bash
npm test
```

Use `npm test`, not `npx jest`: the suites share one test database and must run one after another
(`--runInBand`).

Tests use the `campusvoice_test` database from `.env.test`. Before the run, the migrations are
applied to it (`prisma migrate deploy`); each test file then empties its tables. The helpers refuse
to run against any other database.

## Layout

| Path | What it holds |
| --- | --- |
| `prisma/schema.prisma` | Database schema (copy of `design/schema.prisma`) |
| `prisma/migrations/` | SQL migrations; create new ones with `npm run db:migrate -- --name <change>` |
| `prisma/seed.js` | Demo seed data (demo accounts and [DEMO] complaints) |
| `prisma/config-data.js` | Real categories and deadlines, shared by the seed and the production setup |
| `src/app.js`, `src/server.js` | Express app and server start |
| `src/config.js` | Settings from `.env` and business-rule constants |
| `src/middleware/` | Auth (JWT, roles), validation (zod), uploads (multer), error handler |
| `src/routes/` | HTTP endpoints: auth and profile, complaints, attachments, categories and users, reports, deadlines |
| `src/services/` | Business logic: complaint use cases, status rules, codes, deadlines, response shaping, notifications, mail, one-time links, reports, PDF |
| `src/jobs/` | Escalation, reminders, auto-close, email sending; `index.js` schedules them |
| `scripts/` | `reset-test-db.js`, `run-job.js`, `demo-history.js`, `setup-production.js`, `load-test.js` |
| `tests/` | Jest + Supertest tests |

## Production

Build and run with Docker from the project root: see `DEPLOY.md`. Without Docker:

```bash
npm ci --omit=dev
(cd ../frontend && npm ci && npm run build)
STATIC_DIR=../frontend/dist NODE_ENV=production npm run start:prod   # applies migrations, then starts
npm run setup:prod   # first time only: categories, deadlines, first admin (ADMIN_EMAIL, ADMIN_PASSWORD)
```

## Load test

Only against a test deployment (it creates [LOAD TEST] students and complaints; needs
`REQUIRE_EMAIL_VERIFICATION=false`):

```bash
node scripts/load-test.js http://localhost:4000 ADMIN_EMAIL ADMIN_PASSWORD --users 200 --seconds 60 --rate 100
```

Leave out `--rate` for a stress run. Results are saved as JSON next to the script; keep the ones used in
the report in `docs/test-results/`.
