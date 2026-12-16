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

== First Experiment: Automatic Classification

To test the first item of the future scope, linear SVM classifiers were trained to suggest a complaint's category, responsible department and severity from its text. The code is in the `ml/` folder of the repository; it is a separate prototype, not part of the website.

*Data.* No public dataset of Indian college complaints was found. The closest public one is the University Students Complaints Dataset [25]: 332 complaints written by university students, labelled with 5 categories, 11 responsible departments and 4 severity levels (CC BY 4.0). Paraphrases of one complaint share a group number; both evaluations below keep every group on one side, so the model is never tested on a rewording of a complaint it was trained on.

*Method.* Each complaint is turned into TF-IDF features of words, word pairs and character fragments (which cope with spelling mistakes), and classified with a linear SVM with class weights balanced for the rare classes. Nothing was tuned on the test data. Two baselines are used: always choosing the most common class, and Naive Bayes. Results come from 5-fold cross-validation grouped by paraphrase group, and from the dataset's own test split of 59 complaints.

#figure(
  table(
    columns: (auto, 1.4fr, 1fr, 1fr, 1fr),
    table.header([*Task*], [*Model*], [*Accuracy (5-fold)*], [*Macro F1 (5-fold)*], [*Accuracy (test split)*]),
    table.cell(rowspan: 3)[Category (5)], [Most common class], [0.43], [0.13], [0.49],
    [Naive Bayes], [0.54], [0.34], [0.58],
    [*Linear SVM*], [*0.72*], [*0.64*], [*0.95*],
    table.cell(rowspan: 3)[Department (11)], [Most common class], [0.30], [0.06], [0.32],
    [Naive Bayes], [0.48], [0.24], [0.54],
    [*Linear SVM*], [*0.67*], [*0.54*], [*0.85*],
    table.cell(rowspan: 3)[Severity (4)], [Most common class], [0.25], [0.10], [0.19],
    [Naive Bayes], [0.54], [0.43], [0.64],
    [*Linear SVM*], [*0.60*], [*0.51*], [*0.75*],
  ),
  caption: [SVM complaint classifiers on the University Students Complaints Dataset (run 2026-12-16, scikit-learn 1.10)],
) <tab:svm>

The SVM beats both baselines on every task (@tab:svm). It is best at the category: on cross-validation it chooses the right one of five categories for 72% of complaints. The test split gives higher figures, but with only 59 complaints it is a less reliable guide than cross-validation, whose five folds range from 0.57 to 0.84 in accuracy. Severity is the hardest task, as Jin and Aletras [10] also found: the model never predicted the rare Low level correctly on the test split. Rare departments are the main weakness. With only 8 examination complaints in the dataset, the test complaints about examinations were all sent to other departments.

These results support the plan in the future scope, with two conditions. First, the model should only suggest a category, which the student or staff confirm, since more than one complaint in four would get the wrong category. Second, the dataset's categories differ from CampusVoice's ten, and its students are from one university outside India, so a model for CampusVoice must be retrained on CampusVoice's own complaints. The system already records both the category the student chose and the category a complaint ended in after forwarding, so a term of real use will provide labelled training data.
