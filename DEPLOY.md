# Deploying CampusVoice

CampusVoice runs as **one container** (the API also serves the web app) plus a **MySQL 8** database.
The container is built from the `Dockerfile` in this folder.

Tested on 2026-12-12 (report §6.6): the image builds, `docker compose` starts the app and MySQL,
migrations apply, first-time setup runs, the browser smoke test (`src/frontend/scripts/smoke-live.js`)
passes with no console errors, and data and attachments survive a restart. Option B below has not been
tried yet, because it needs an account in the team's name.

## What every deployment needs

| Setting | What to put |
| --- | --- |
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:3306/DATABASE` (compose fills this in itself) |
| `JWT_SECRET` | Random string of at least 32 characters: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `APP_URL` and `CORS_ORIGIN` | The public address, e.g. `https://campusvoice.example.com` |
| `SMTP_URL`, `MAIL_FROM` | An email account for sending (verification and password reset need it). Without it, mail is only saved inside the container |
| `REQUIRE_EMAIL_VERIFICATION` | `true` on a real site. Set `false` only if there is no mail server yet |
| `ALLOWED_EMAIL_DOMAIN` | Empty (anyone can register) or a domain such as `college.edu` |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | First grievance-cell admin, used once by `npm run setup:prod` |

All settings are listed with comments in `.env.production.example`. Never commit the filled-in copy.

The site must be served over **HTTPS** (NFR-4). Hosting platforms add it automatically; on your own server,
put a reverse proxy such as Caddy in front of port 4000.

## Option A: any machine with Docker (tested)

For a college server, a lab machine or a small cloud server.

1. Install Docker, then copy this repository to the machine.
2. Create the settings file and fill it in:

   ```bash
   cp .env.production.example .env.production
   ```

3. Build and start:

   ```bash
   docker compose --env-file .env.production up -d --build
   ```

4. First time only, create the categories, deadlines and the admin:

   ```bash
   docker compose --env-file .env.production exec app npm run setup:prod
   ```

5. Open `http://SERVER:4000`, log in with **Admin Login**, add other grievance cell members under **People** and choose who is responsible for each category under **Categories**.

Data lives in two Docker volumes: `db-data` (database) and `uploads` (attachments). Back up both (NFR-8),
for example every night:

```bash
docker compose --env-file .env.production exec db sh -c 'mysqldump -u campusvoice -p"$MYSQL_PASSWORD" campusvoice' > backup-$(date +%F).sql
```

Updating to a new version: `git pull`, then step 3 again. New migrations are applied on start and never delete data.

## Option B: Railway (a hosting platform; not yet tried)

Railway can run the Dockerfile and a MySQL database in one project. Check its current prices first:
it has had a trial credit and then a small monthly fee.

1. Create a Railway account, and a project from the GitHub repository. Railway finds the `Dockerfile`.
2. Add a **MySQL** database to the project.
3. In the app service's **Variables**, set `DATABASE_URL` to the MySQL service's `MYSQL_URL` variable
   (Railway offers it as a reference), plus `JWT_SECRET`, `APP_URL`, `CORS_ORIGIN`, the mail settings and
   `REQUIRE_EMAIL_VERIFICATION`.
4. Add a **volume** to the app service, mounted at `/data/uploads`, so attachments are kept between deploys.
   Railway volumes belong to the root user, so also set `RAILWAY_RUN_UID=0`.
5. Generate a public domain under **Settings → Networking**, then put that address in `APP_URL` and `CORS_ORIGIN`.
6. Run `npm run setup:prod` once from the service's shell (with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set).

## Things to know about free hosting

- **Sleeping servers:** free plans often stop the app after some idle minutes. The daily jobs
  (escalation 06:00, auto-close 06:15, reminders 09:00 IST) then do not run on time. Escalation and auto-close
  also run whenever the server starts and pick up everything that is overdue, so they catch up when the app
  wakes; a missed 09:00 reminder is skipped, and emails wait until the app is awake. For a real deployment use
  a plan that keeps the app running.
- **Temporary disks:** without a volume, attachments are lost on every deploy.
- **No sample data:** the setup script adds only categories, deadlines and the first admin. Test fixtures
  (`prisma/test-seed.js`) refuse any database except `campusvoice_test`, so they cannot reach a live site.

## Checking a deployment

From `src/frontend/` on any computer with the project installed:

```bash
node scripts/smoke-live.js https://YOUR-SITE ADMIN_EMAIL ADMIN_PASSWORD
```

It registers a test student, files a complaint with a photo, downloads it, and has the admin open it and
download the reports. Everything it creates is marked [SMOKE TEST]. It needs email confirmation switched off,
or an already confirmed student account given as `STUDENT_EMAIL` and `STUDENT_PASSWORD`.
