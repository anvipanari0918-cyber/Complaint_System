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

To test the first item of the future scope, SVM classifiers were trained to suggest a complaint's category, responsible department and severity from its text. The code is in the `ml/` folder of the repository; it is a separate prototype, not part of the website.

*Data.* No public dataset of Indian college complaints was found. The closest public one is the University Students Complaints Dataset [25]: 332 complaints written by university students, labelled with 5 categories, 11 responsible departments and 4 severity levels (CC BY 4.0). Paraphrases of one complaint share a group number; both evaluations below keep every group on one side, so the model is never tested on a rewording of a complaint it was trained on.

*Method (version 1).* Each complaint is turned into TF-IDF features of words, word pairs and character fragments (which cope with spelling mistakes), and classified with a linear SVM with class weights balanced for the rare classes, using library defaults. Two baselines are used: always choosing the most common class, and Naive Bayes. Results come from 5-fold cross-validation grouped by paraphrase group, and from the dataset's own test split of 59 complaints.

*Method (version 2).* TF-IDF only matches words that appear in training, so "results not published" and "marks not declared" look unrelated to it. Version 2 replaces the TF-IDF features with sentence embeddings from a pre-trained multilingual model, paraphrase-multilingual-MiniLM-L12-v2 [26], which places sentences with similar meaning close together, in English and in about fifty other languages including Hindi and Marathi. The SVM's kernel (linear or RBF) and its C setting are chosen by a 4-fold grouped cross-validation inside the training data only, so the data each model is scored on never influences its settings (nested cross-validation).

The model was chosen in a separate experiment (`ml/improve_svm.py`) that compared six variants on the same 15 folds: 5-fold cross-validation stratified by label and grouped by paraphrase group, repeated with 3 different shuffles. The variants were version 1, version 1 with tuned settings, three sentence-embedding models, and TF-IDF and embeddings combined (@tab:svm-improve). Tuning version 1's settings gained almost nothing. Sentence embeddings helped the category and department tasks clearly and the severity task not at all, so version 2 is used for category and department and severity keeps version 1.

#figure(
  table(
    columns: (auto, 1.6fr, 1fr, 1fr, auto),
    table.header([*Task*], [*Model*], [*Accuracy*], [*Macro F1*], [*Folds where better than v1*]),
    table.cell(rowspan: 3)[Category], [SVM v1 (TF-IDF)], [0.75 ± 0.08], [0.65 ± 0.10], [--],
    [v1 with tuned settings], [0.76 ± 0.07], [0.66 ± 0.09], [4 of 15],
    [*SVM v2 (multilingual embeddings)*], [*0.83 ± 0.08*], [*0.78 ± 0.10*], [*14 of 15*],
    table.cell(rowspan: 3)[Department], [SVM v1 (TF-IDF)], [0.73 ± 0.06], [0.58 ± 0.10], [--],
    [v1 with tuned settings], [0.74 ± 0.07], [0.60 ± 0.11], [7 of 15],
    [*SVM v2 (multilingual embeddings)*], [*0.80 ± 0.06*], [*0.66 ± 0.11*], [*14 of 15*],
    table.cell(rowspan: 3)[Severity], [*SVM v1 (TF-IDF)*], [*0.67 ± 0.09*], [*0.59 ± 0.10*], [--],
    [Multilingual embeddings], [0.57 ± 0.11], [0.51 ± 0.10], [5 of 15],
    [TF-IDF and embeddings combined], [0.68 ± 0.06], [0.60 ± 0.07], [5 of 15],
  ),
  caption: [Improving the SVM: mean ± standard deviation over 15 grouped folds, settings tuned inside the training folds (run 2026-12-16). "Folds where better" counts folds where the macro F1 beat version 1.],
) <tab:svm-improve>

#figure(
  table(
    columns: (auto, 1.4fr, 1fr, 1fr, 1fr),
    table.header([*Task*], [*Model*], [*Accuracy (5-fold)*], [*Macro F1 (5-fold)*], [*Accuracy (test split)*]),
    table.cell(rowspan: 4)[Category (5)], [Most common class], [0.43], [0.13], [0.49],
    [Naive Bayes], [0.54], [0.34], [0.58],
    [SVM v1 (TF-IDF)], [0.72], [0.64], [0.95],
    [*SVM v2 (embeddings)*], [*0.76*], [*0.66*], [*0.93*],
    table.cell(rowspan: 4)[Department (11)], [Most common class], [0.30], [0.06], [0.32],
    [Naive Bayes], [0.48], [0.24], [0.54],
    [SVM v1 (TF-IDF)], [0.67], [0.54], [0.85],
    [*SVM v2 (embeddings)*], [*0.75*], [*0.58*], [*0.81*],
    table.cell(rowspan: 3)[Severity (4)], [Most common class], [0.25], [0.10], [0.19],
    [Naive Bayes], [0.54], [0.43], [0.64],
    [*SVM v1 (TF-IDF)*], [*0.60*], [*0.51*], [*0.75*],
  ),
  caption: [SVM complaint classifiers against the baselines on the first evaluation: the original 5 grouped folds and the dataset's test split (run 2026-12-16, scikit-learn 1.10). The model in bold is the one used for each task.],
) <tab:svm>

On the 15 folds of @tab:svm-improve, version 2 raised category accuracy from 75% to 83% and department accuracy from 73% to 80%, and it beat version 1 on 14 of the 15 folds for both tasks. On the original five folds (@tab:svm) the gain is smaller: 72% to 76% for the category and 67% to 75% for the department. On the 59-complaint test split, version 2 got one category and two departments fewer right than version 1. That split is too small to separate the two versions: one complaint is 1.7 percentage points. The 15-fold comparison is the more reliable one because it scores every complaint three times in different folds, and the cross-validation figures are a better guide than the test split, which happened to be easy. One caution applies: version 2 was chosen after comparing six variants on these 332 complaints, so its figures are slightly optimistic. The true check will be CampusVoice's own complaints.

Version 2 fixes the most visible weakness of version 1: "Exam results for 3rd semester are not published yet" was sent to Maintenance by version 1 and goes to Examination with version 2. Severity remains the hardest task, as Jin and Aletras [10] also found, and no variant tried improved it; it depends on details such as how long a problem has lasted, which a short text often leaves out. Rare departments with three to eight examples (Canteen, Registrar, Examination) are still learned poorly. Because the embedding model is multilingual, version 2 also accepts complaints in Hindi or Marathi, but it was trained only on English complaints and has not been tested on other languages.

These results support the plan in the future scope, with two conditions. First, the model should only suggest a category, which the student or staff confirm, since about one complaint in six would still get the wrong category. Second, the dataset's categories differ from CampusVoice's ten, and its students are from one university outside India, so a model for CampusVoice must be retrained on CampusVoice's own complaints. The system already records both the category the student chose and the category a complaint ended in after forwarding, so a term of real use will provide labelled training data.
