#import "../template.typ": todo

#heading(numbering: none)[Appendix A: User Manual]
#todo[Step-by-step guide for students, staff and admin, with screenshots.]

#heading(numbering: none)[Appendix B: Source Code Repository]
The complete project is kept in a Git repository on GitHub: `https://github.com/anvipanari0918-cyber/Complaint_System` (public).

#figure(
  table(
    columns: (auto, 1fr),
    table.header([*Folder or file*], [*Contents*]),
    [`docs/`], [This report, the synopsis and the SRS (Typst), figures, screenshots and the raw performance results (`docs/test-results/`)],
    [`design/`], [Database schema (`schema.prisma`) and API design (`api.md`)],
    [`src/backend/`], [REST API: Node.js, Express and Prisma; database migrations, seed and setup scripts, Jest tests, load test],
    [`src/frontend/`], [Web app: React, Vite and Tailwind CSS; Playwright browser tests, page timing and smoke test scripts],
    [`uat/`], [User acceptance testing plan, questionnaire, observation sheet and scoring script (§6.5)],
    [`literature-review/`], [The literature review of Chapter 2],
    [`Dockerfile`, `docker-compose.yml`, `DEPLOY.md`], [Building and running the system on a server (§6.8)],
    [`PROJECT_PLAN.md`, `TODO.md`], [Plan, timeline, decision log and task list],
  ),
  caption: [Repository layout],
) <tab:repo>
