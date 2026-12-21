#import "../template.typ": todo

= Results and Discussion

This chapter brings together the results of the finished system. Every figure in it comes from a real test run described in Chapter 6. Results that need real users (the pilot and user acceptance testing) are marked as still to come.

== The Finished System

All 32 functional requirements still in force (FR-1 to FR-34 without FR-20 and FR-33, removed with the staff role on 2026-12-21) and the eight business rules (BR-1 to BR-8) of Chapter 3 are built, and each is covered by at least one automated test that names it. The system runs as a production build in a Docker container with its own MySQL database (§5.6), and it passed the deployment test in §6.8. The screens of the finished system are shown in Chapter 5:

- *Students:* the landing page (@fig:screen-landing), overview (@fig:screen-student), complaint form (@fig:screen-new), complaint page with its timeline (@fig:screen-detail-student) and rating (@fig:screen-feedback).
- *Grievance cell:* the login page (@fig:screen-login, @fig:screen-portal-admin), the overview with the member's own queue (@fig:screen-admin), the complaint page with its actions (@fig:screen-detail-admin), reports (@fig:screen-reports), category and deadline settings (@fig:screen-categories, @fig:screen-deadlines).
- *Email:* status-change email (@fig:screen-email).

These screenshots show demonstration data marked "[DEMO]", or test fixtures marked "[TEST]"; the figures in them are not results of the system's use.

== Summary of Test Results

@tab:results-summary collects the results of Chapter 6.

#figure(
  table(
    columns: (1fr, 1.6fr, auto),
    table.header([*Check*], [*Result*], [*Section*]),
    [Backend API tests], [129 of 129 passed; 94.6% of statements and 81.1% of branches covered], [§6.2],
    [Browser tests], [58 of 58 passed, including the full student–grievance cell journey], [§6.3],
    [Accessibility], [18 pages checked with axe-core against WCAG 2.1 A and AA; no serious or critical problems], [§6.3],
    [Phone layout], [No sideways scrolling on 10 pages at Pixel 7 size; menu works], [§6.3],
    [Test cases], [TC-1 to TC-12 all passed; 10 of them run through the interface], [§6.4],
    [Response time, 200 users at 100 requests per second], [Median 55 ms reading and 247 ms writing; slowest 664 ms and 803 ms; no errors], [§6.6],
    [Page load on a slow 4G connection], [Median 1.2–2.0 s for the five main pages], [§6.6],
    [Dependency audit], [No known vulnerabilities in the packages the running system uses], [§6.7],
    [Deployment], [Docker build started, data and uploads kept across a restart, smoke test passed], [§6.8],
  ),
  caption: [Summary of test results],
) <tab:results-summary>

=== Non-functional requirements

@tab:nfr-results shows which non-functional requirements are met by measurement and which still need the pilot.

#figure(
  table(
    columns: (1.1fr, 1.7fr, 1fr),
    table.header([*Requirement*], [*Evidence*], [*Status*]),
    [NFR-1 Usability], [Needs user acceptance testing (SUS score, time to submit)], [Pending (§6.5)],
    [NFR-2 Screen sizes], [Responsive tests at phone size; screenshots at desktop size], [Met],
    [NFR-3 Performance], [All API responses under 1 s and pages under 3 s with 200 users], [Met],
    [NFR-4 Security], [bcrypt hashes, signed 24-hour tokens, login limit, HTTPS through the host], [Met; HTTPS depends on the hosting (§5.6)],
    [NFR-5 Access by role], [Tests for other students' complaints and other users' notifications (404)], [Met],
    [NFR-6 Uploads], [Type, content, size and count checks; protected download], [Met],
    [NFR-7 Privacy], [Anonymity tests on pages, notifications, emails, CSV and PDF], [Met],
    [NFR-8 Reliability], [No data lost across a container restart; daily backup is a hosting setting], [Partly met; backup set up at deployment],
    [NFR-9 Availability], [Needs a live deployment over a term], [Pending],
    [NFR-10 Maintainability], [Three layers; every endpoint has tests], [Met],
    [NFR-11 Scalability], [16,559 complaints in the load test without errors; reports page fixed for large tables], [Met for the tested size],
    [NFR-12 Accessibility], [axe-core checks, keyboard tests, visible focus, contrast checked], [Met],
  ),
  caption: [Non-functional requirements and their evidence],
) <tab:nfr-results>

== Comparison with Existing Systems

@tab:feature-compare compares CampusVoice with the complaint systems reviewed in Chapter 2: five college systems and, for anonymity, the workplace harassment system of [13]. It lists a feature for a paper only as far as the paper describes it; a dash means the paper does not say.

#figure(
  text(size: 9pt, table(
    columns: (1.7fr, 0.7fr, 0.55fr, 0.55fr, 0.95fr, 0.8fr, 1fr, 1.3fr),
    align: (left, center, center, center, center, center, center, center),
    table.header([*Feature*], [*[2]*], [*[5]*], [*[6]*], [*[11]*], [*[12]*], [*[13]*], [*CampusVoice*]),
    [Online submission], [Yes], [Yes], [Yes], [Yes], [Yes], [Yes], [Yes],
    [Unique ID and status tracking], [–], [Yes], [Yes], [Progress bar], [Yes], [–], [Yes, with full history],
    [Alerts on status change], [Push], [No], [No], [–], [No], [–], [In-app and email],
    [Deadlines and automatic escalation], [–], [No], [No], [–], [No], [–], [Yes],
    [Anonymous complaints], [No], [No], [No], [No], [No], [Yes (blockchain)], [Yes (access control)],
    [Rating after resolution], [–], [No], [No], [–], [–], [–], [Yes],
    [Reports and export], [–], [–], [–], [–], [Admin module], [–], [Charts, CSV, PDF],
    [Usability measured], [SUS 72], [–], [–], [33 users], [–], [–], [Pending (§6.5)],
  )),
  caption: [CampusVoice compared with complaint systems from the literature review],
) <tab:feature-compare>

The comparison shows that CampusVoice is the only system in the review that combines status alerts, deadline-based escalation, anonymity and a resolution rating in one college system, which was the gap identified in §2.4. It also brings the system in line with the AICTE 2019 and UGC 2023 regulations (§3.1.2), which require an online portal and referral of grievances within 15 days. Automatic classification, which works well outside colleges [14, 21], is not built; it is left as future work (Chapter 8).

== Results from Use

#todo[After deployment and user acceptance testing (Phase 7): real figures from the pilot, such as the number of complaints, average resolution time and share resolved within the deadline, taken from the Reports page.]

#todo[Compare with the existing verbal process: time to file a complaint, time to resolve, visibility for students. Use only measured figures from the pilot and §6.5.]

== Discussion

Testing found five defects before any user saw the system (§6.2): duplicate complaint codes under load, a category edit that could remove the High-priority rule for harassment, sessions that survived a password change, a login limit that could have locked out a whole campus network, and an unclear error message. Each was fixed and is now covered by a test. The performance tests found that the reports page slowed down as complaints grew; after the fix the same request took 63 ms instead of 607 ms. Compression cut the page size from about 530 KB to 200 KB and brought every page under the 3-second target on a slow connection.

The main limitation of these results is that they come from automated tests and one machine. Whether students find the system easy to use, and whether complaints are resolved faster than with the verbal process, can only be shown by the user acceptance testing and the pilot.
