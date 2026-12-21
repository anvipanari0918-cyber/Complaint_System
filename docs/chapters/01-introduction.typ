#import "../template.typ": todo

= Introduction

== Background

Every college receives complaints from students about teaching, examinations, hostels, the library, the canteen, transport, infrastructure and, in serious cases, ragging or harassment. In many colleges these complaints are still made verbally to a teacher, a class coordinator or office staff. Nothing is written down, so a complaint can be forgotten, passed between people without an owner, or closed without the student knowing.

Online complaint systems have been built for universities in several countries, and studies show they make complaints faster to handle and easier to track than manual methods [2], [5]. This project builds such a system for a college, adding the features that the literature review in Chapter 2 found missing.

== Problem Statement

Students currently have to inform teachers or college staff verbally about their complaints. This makes it difficult to record complaints, track them and confirm that they were resolved, and it gives students no visibility or accountability. The college needs a system that allows students to submit complaints online, track their complaint status and receive updates from the college administration.

== Objectives

+ Let students register complaints online by category, with optional attachments and an option to stay anonymous.
+ Give every complaint a unique ID and a visible status history.
+ Notify students by email and in the app whenever the status of their complaint changes.
+ Route each complaint to the responsible member of the grievance cell and escalate it automatically if it is not resolved within a set time.
+ Collect student feedback on how each complaint was resolved.
+ Give the administration a dashboard and reports on complaint volume, categories and resolution time.

== Scope of the Project

*In scope:* a responsive web application for two roles (student and the grievance cell, or admin) covering complaint submission, assignment, status tracking, notifications, escalation, feedback and reporting for a single college.

*Out of scope for this version:* a native mobile app, automatic complaint classification with machine learning, and integration with university-level or government grievance portals. These are listed as future scope in Chapter 8.

== Methodology

The project follows an iterative model: requirements and design are fixed first, then the system is built and tested in short cycles, with the report updated at the end of each phase. @tab:timeline shows the planned schedule.

#figure(
  table(
    columns: (auto, 1fr, auto, auto),
    align: (center, left, center, center),
    table.header([*Phase*], [*Activity*], [*Start*], [*End*]),
    [1], [Ideation and literature review], [2026-12-07], [2026-12-13],
    [2], [Requirements and analysis], [2026-12-14], [2026-12-27],
    [3], [System design], [2026-12-28], [2027-01-10],
    [4], [Setup and backend core], [2027-01-11], [2027-01-31],
    [5], [Frontend and user modules], [2027-02-01], [2027-02-21],
    [6], [Advanced features], [2027-02-22], [2027-03-07],
    [7], [Testing and deployment], [2027-03-08], [2027-03-21],
    [8], [Report and presentation], [2027-03-22], [2027-04-04],
  ),
  caption: [Project timeline],
) <tab:timeline>

== Organization of the Report

Chapter 2 reviews 21 research papers on complaint and grievance systems. Chapter 3 analyses the existing system and states the requirements. Chapter 4 presents the system design. Chapter 5 describes the implementation, Chapter 6 the testing, and Chapter 7 the results. Chapter 8 concludes the report and lists future work.
