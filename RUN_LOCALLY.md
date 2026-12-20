# Run CampusVoice on your laptop

## 1. Install two programs (once)

| Program | Where | Notes |
| --- | --- | --- |
| **Node.js 22 LTS** or newer | https://nodejs.org | Keep the default options. |
| **MySQL 8** (Community Server) | Windows: https://dev.mysql.com/downloads/installer/ · macOS: https://dev.mysql.com/downloads/mysql/ | Choose a password for the `root` user and write it down. Leave the port at 3306. |

MySQL must be running. On Windows the installer starts it as a service automatically.

## 2. Unpack the project

Unzip `campusvoice.zip` somewhere simple, for example `C:\campusvoice` or `~/campusvoice`.

## 3. Start it

- **Windows:** double-click `run_campusvoice.bat`.
- **macOS / Linux:** open a terminal in the folder and run `./run_campusvoice.sh`.

**The first time**, it asks a few questions (press Enter to accept the value in brackets):

1. MySQL host, port, user (`root`) and the root password you chose when installing MySQL.
2. The database name (`campusvoice`); it is created for you.
3. The first grievance-cell admin: email, name and a password (at least 8 characters, with a letter and a number).

It then installs the packages (a few minutes, first time only), creates the tables, the 10 complaint
categories and the 3 deadline rules, and opens **http://localhost:5173** in your browser.

**Every later time** it skips the questions and starts in a few seconds.

To stop CampusVoice, press **Ctrl+C** in its window (or close the window).

## 4. Use it

- Log in with the admin email and password you chose.
- Add staff under **Users**, then assign them to categories under **Categories**.
- Students register themselves from the sign-up page.
- On a laptop there is no mail server, so emails (notifications, password resets) are saved as files in
  `src/backend/tmp-mail/` instead of being sent, and new students can log in without confirming their email.

## If something goes wrong

| Message | What to do |
| --- | --- |
| `Node.js is not installed` / `needs Node.js 22` | Install Node.js 22 LTS from https://nodejs.org, then close and reopen the window. |
| `P1000: Authentication failed` or `Can't reach database server` | MySQL is not running, or the password is wrong. Start MySQL (Windows: Services → MySQL80 → Start), delete `src/backend/.env` and run again to re-enter the details. |
| `port 4000 or 5173 already in use` | Another copy is still running. Close it and try again. |
| `ADMIN_PASSWORD: ...` | The admin password is too weak. Delete `src/backend/.env` and run again. |

**Your settings** are in `src/backend/.env`. It holds your MySQL password and a secret key: never share
it or put it on GitHub (it is git-ignored). Deleting it makes the launcher ask the questions again; your
complaints and users stay in the database.
