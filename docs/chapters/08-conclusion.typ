#import "../template.typ": todo

= Conclusion and Future Scope

== Conclusion

This project set out to replace verbal complaint reporting in colleges with an online system in which every complaint is recorded, tracked and answered. CampusVoice, a web application built with React, Node.js, Express and MySQL, meets each of the six objectives in Chapter 1:

+ *Online complaints by category, with attachments and anonymity.* Students raise complaints in ten categories with up to three photos or documents, and can stay anonymous; their identity is hidden on every page, notification, email and export (BR-5).
+ *Unique ID and visible history.* Each complaint gets a code such as `CV-2026-000123` and a timeline that records every status change, remark and reply. History rows can only be added, never edited.
+ *Notifications.* Students are told in the app and by email at every status change.
+ *Routing and escalation.* Each complaint goes to the staff member responsible for its category, gets a deadline by priority, and is escalated to the grievance cell automatically when the deadline passes. Staff get a reminder the day before the deadline.
+ *Feedback.* Students rate the resolution from 1 to 5 and can reopen a complaint within 7 days.
+ *Dashboard and reports.* The grievance cell sees complaints by category, status, month and rating, and downloads them as CSV or PDF.

All 121 backend tests and 44 browser tests pass, all twelve test cases pass, and the system met the performance target with 200 users at once (Chapter 7). Compared with the college systems in the literature review, CampusVoice is the only one that combines status alerts, deadline-based escalation, anonymity and a resolution rating (@tab:feature-compare). It also follows the AICTE 2019 and UGC 2023 grievance regulations, which require an online portal and referral of grievances within 15 days.

#todo[After user acceptance testing: add the SUS score, the time taken to submit a complaint (NFR-1) and the main feedback from students and staff.]

== Limitations

- The system has been tested with automated tests and on one machine; it has not yet been used by real students and staff (§6.5).
- Students choose the category themselves; a wrong choice sends the complaint to the wrong person until staff forward it.
- Appeals to the ombudsperson, required by the UGC regulations, happen outside the system.
- The sign-in token is kept in browser storage rather than an HTTP-only cookie.
- It is a website only; there is no mobile app or push notification.
- Daily backups and HTTPS depend on the hosting service and are set up at deployment.

== Future Scope

- Automatic complaint classification and routing using text classifiers such as SVM or BERT, following [14] and [21].
- Severity detection to set complaint priority automatically [10].
- A native Android and iOS app with push notifications [2].
- Appeals to the ombudsperson handled inside the system, with their own deadlines, as described in the UGC regulations [23].
- Integration with university-level grievance portals.
- Multilingual complaint forms (for example Marathi and Hindi alongside English).
- Keeping the sign-in token in an HTTP-only cookie instead of browser storage (§5.3.5).
