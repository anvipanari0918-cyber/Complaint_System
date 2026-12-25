# CampusVoice

**Online Student Complaint and Grievance Tracking System**

CampusVoice is a web application that lets college students raise complaints online, track them with a
unique ID and get updates from the college, instead of reporting problems verbally to teachers or staff.
The college's grievance cell (admin) receives every complaint, updates its status with remarks, shares the
work among its members, sees escalations and reads reports. It is an independent product and carries no
institute's branding.

This is a college project; the full project report is in [`docs/report.pdf`](docs/report.pdf).

## Features

**For students**
- Register with a college email (confirmed by an emailed link) and log in through **Student Login**
- Raise a complaint with a category, description, location and up to three photos or PDF documents
- Get a unique tracking ID (for example `CV-2026-000001`) the moment a complaint is submitted
- Raise a complaint **anonymously**: the grievance cell never sees the student's name
- Follow the status: Submitted → Under review → In progress → Resolved / Rejected, with a timeline of every change
- In-app notifications and emails on every status change
- Rate how a resolved complaint was handled, or reopen it within 7 days

**For the grievance cell (admin)**
- **Admin Login** with an overview of open, overdue and escalated complaints and each member's own queue
- Search and filter every complaint; update status with a remark; reply to the student or add internal notes
- Assign complaints to grievance cell members; each category has a responsible member and a deadline
- Automatic escalation of complaints that pass their deadline, reminders and auto-close (scheduled jobs)
- Ragging and harassment complaints are always High priority and visible to the whole grievance cell
- Reports by category, status and month, with CSV and PDF export
- Manage people (grievance cell members) and categories, priorities and deadlines

**Quality**
- Role-based access with JWT sessions; other students' complaints are hidden (404), login rate limits
- Accessible (WCAG 2.1 AA checks with axe-core on every page) and responsive down to phone width
- 129 API tests (Jest + Supertest) and 61 browser tests (Playwright)

## Technologies used

| Part | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4 |
| Backend | Node.js 22 LTS, Express (REST API), Zod validation |
| Database | MySQL 8 with Prisma ORM |
| Authentication | JWT with role-based access (student / admin), bcrypt password hashing |
| Email and jobs | Nodemailer (or email saved as files when no mail server is set), node-cron |
| Reports | PDFKit (PDF), CSV export, charts built in HTML/CSS |
| Testing | Jest + Supertest (API), Playwright + axe-core (browser and accessibility) |
| Deployment | Dockerfile and docker-compose (see [`DEPLOY.md`](DEPLOY.md)) |
| Research prototype | Python SVM complaint classifier in [`ml/`](ml/) (future scope) |

## Project structure

```
CampusVoice/
├── src/backend/        REST API: Express + Prisma (routes → services → database)
├── src/frontend/       Web app: React + Vite + Tailwind
├── design/             Database schema and API design
├── docs/               Project report, synopsis, SRS (Typst + PDF), figures and screenshots
├── ml/                 SVM complaint classifier prototype (Python)
├── uat/                User acceptance testing kit
├── scripts/            Launcher logic used by run_campusvoice.bat / .sh
├── run_campusvoice.bat One-click start on Windows (run_campusvoice.sh on macOS / Linux)
├── Dockerfile, docker-compose.yml, DEPLOY.md   Production deployment
└── PROJECT_PLAN.md, TODO.md                    Plan, timeline and progress
```

## Installation

**Requirements:** [Node.js 22 LTS](https://nodejs.org) or newer and [MySQL 8](https://dev.mysql.com/downloads/installer/).
No API keys are needed. Sending real email is optional (`SMTP_URL`); without it, emails are saved as files.

```bash
git clone https://github.com/anvipanari0918-cyber/Complaint_System.git
cd Complaint_System
```

## How to run the project

### Windows: one click (recommended)

**Install once:**

1. **Node.js 22 LTS or newer:** https://nodejs.org (default options).
2. **MySQL 8:** https://dev.mysql.com/downloads/installer/ → *Server only*. Choose a root password and
   keep it; leave port 3306 and "Start the MySQL Server at System Startup" ticked.

**Start:** double-click **`run_campusvoice.bat`** in this folder.

- **First time:** it creates the settings file `src\backend\.env` and opens it in Notepad. Replace the three
  `FILL_IN` values (your MySQL root password, and the email and password for your admin login), save,
  close Notepad, and double-click `run_campusvoice.bat` again. The secret key (`JWT_SECRET`) is made for you.
- It then installs packages (first time, and again only when the package list changes), creates the database
  tables, categories and deadlines, starts the API and the website, and opens **http://localhost:5173**.
- **Log in:** choose **Log in**, then **Admin Login** (grievance cell) or **Student Login**. The admin
  email and password in `.env` are used only the first time; if MySQL already has an admin, that one is kept
  and the window says which email it uses.
- Keep its window open while you use CampusVoice. To stop, press **Ctrl+C** and answer **Y** (or close the window); the
  API and the website both stop.
- Double-clicking it again while CampusVoice is running only tells you so; the running copy is not touched.

**If it stops with a message:** the window stays open and says what to do. The common ones:

| Message | What to do |
| --- | --- |
| Node.js is not installed | Install Node.js 22 LTS, close the window, try again. |
| MySQL is not answering | Start MySQL: Start menu → *Services* → **MySQL80** → *Start*. Not listed? Open *MySQL Installer* → *Reconfigure* next to MySQL Server. |
| MySQL refused the login | The password in `DATABASE_URL` in `src\backend\.env` is wrong. Fix it and save. |
| Port 4000 / 5173 is already in use | CampusVoice is already running in another window. Use that one or close it. |

**Your data** lives in MySQL (database `campusvoice`), not in this folder, so it stays when you replace the
project folder. Uploaded attachments are in `src\backend\uploads\`, and your settings in `src\backend\.env`:
copy both into a new copy of the folder to keep them. Never share `.env` or put it on GitHub.

macOS / Linux: same steps, with `./run_campusvoice.sh`.

### Manual setup (any system)

```bash
# 1. Backend settings: copy the example and edit it
cd src/backend
cp .env.example .env
```

In `src/backend/.env`, set `DATABASE_URL` to your MySQL user and password, set `JWT_SECRET` to a long random
string, and add the first admin login:

```
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=choose-a-password-1
```

```bash
# 2. Backend: install, create the tables, add categories, deadlines and the first admin, start
npm ci
npx prisma migrate deploy
npm run setup
npm run dev            # API on http://localhost:4000/api/v1

# 3. Frontend (in a second terminal)
cd src/frontend
npm ci
npm run dev            # website on http://localhost:5173
```

Open http://localhost:5173, choose **Log in → Admin Login** and use the admin email and password from `.env`.
Students create their own accounts with **Register**.

### Tests

```bash
cd src/backend && npm test          # API tests (uses the separate campusvoice_test database, see .env.test)
cd src/frontend && npm run test:e2e # browser tests (starts its own servers on the test database)
```

## Screenshots

Screenshots use the automated tests' fixtures; complaints marked "[TEST]" are not real complaints.

| Home page | Login: Student or Admin |
| --- | --- |
| ![Home page](docs/figures/screens/landing.png) | ![Login page](docs/figures/screens/login.png) |
| **Student dashboard** | **Raise a complaint** |
| ![Student dashboard](docs/figures/screens/student-dashboard.png) | ![New complaint form](docs/figures/screens/new-complaint.png) |
| **Complaint page (grievance cell)** | **Grievance cell overview** |
| ![Complaint page](docs/figures/screens/complaint-detail-admin.png) | ![Admin overview](docs/figures/screens/admin-overview.png) |
| **Reports** | **On a phone** |
| ![Reports](docs/figures/screens/admin-reports.png) | ![Home page on a phone](docs/figures/screens/landing-mobile.png) |

## Security notes

- Never commit `src/backend/.env`: it holds your database password, JWT secret and admin login. It is listed
  in `.gitignore`; only `.env.example` files with placeholders (and the test-only `.env.test`) are in the repository.
- Uploaded attachments (`src/backend/uploads/`) are not committed either.

## Documentation

- [`docs/report.pdf`](docs/report.pdf): project report · [`docs/srs.pdf`](docs/srs.pdf): requirements specification · [`docs/synopsis.pdf`](docs/synopsis.pdf): synopsis
- [`design/api.md`](design/api.md): REST API · [`design/schema.prisma`](design/schema.prisma): database schema
- [`DEPLOY.md`](DEPLOY.md): putting it online · [`CLAUDE.md`](CLAUDE.md): developer guide and working rules
