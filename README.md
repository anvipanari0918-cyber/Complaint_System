# CampusVoice

An online complaint and grievance tracking system for colleges. Students raise complaints online and
track them to resolution; the college's grievance cell (admin) receives and resolves every complaint, shares
the work among its members, sees escalations and reads reports. There is no separate staff login.

- **Website:** React + Vite (`src/frontend/`), http://localhost:5173
- **API:** Node.js + Express + Prisma (`src/backend/`), http://localhost:4000/api/v1
- **Database:** MySQL 8
- **Keys:** none needed. Sending real email is optional (`SMTP_URL`); without it, emails are saved as files.

More detail: `CLAUDE.md` (project guide), `DEPLOY.md` (putting it online), `docs/report.pdf` (project report).

## How to run on Windows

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
