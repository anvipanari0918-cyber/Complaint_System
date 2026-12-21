#import "../template.typ": todo

= Literature Review

== Introduction

This review covers published research from 2019 to 2026 on online complaint and grievance management, mainly in colleges and universities. It supports the design of *CampusVoice*, a web-based system that lets students submit complaints online, track their status and receive updates from the administration. Today these complaints are made verbally to teachers or staff.

The papers were found through Google Scholar, IEEE Xplore, Springer, ResearchGate and open-access journals. Search terms included "student complaint management system", "online grievance redressal", "complaint classification machine learning" and "blockchain complaint system". A paper was included if it proposed, built or evaluated a digital complaint or grievance system, or a method used inside one, such as automatic classification or tracking.

== Summary of Reviewed Papers

This review covers 21 papers published between 2019 and 2025. Thirteen build or evaluate complaint handling in colleges, universities or hostels. Six cover automatic complaint classification, and two cover blockchain security. They are listed oldest first, and the numbers match the References section.

#figure(
  text(size: 9pt, table(
    columns: (auto, 1.1fr, 1.8fr, 1.6fr),
    table.header([*No.*], [*Author(s), year*], [*Title and venue*], [*Approach and key finding*]),
    [1], [Preoţiuc-Pietro, Gaman & Aletras, 2019], [Automatically Identifying Complaints in Social Media \ _ACL 2019_], [Twitter complaint dataset across 9 domains; feature-based and neural classifiers. Up to 79 F1 at detecting complaints; dataset made public.],
    [2], [Illias, Abdul Hamid & Shaffiei, 2020], [PNSCares: The Android Based Mobile Application to Manage Student Complaints \ _Bulletin of Electrical Engineering and Informatics 9(3)_], [Android app, Mobile Application Development Life Cycle, System Usability Scale. Replaced paper forms at Politeknik Nilai; SUS score 72 (good usability).],
    [3], [Jin & Aletras, 2020], [Complaint Identification in Social Media with Transformer Networks \ _COLING 2020_], [Pre-trained transformers combined with linguistic features. Macro F1 up to 87, beating paper 1 by a large margin.],
    [4], [Oguntosin et al., 2021], [Development of a Web-Based Complaint Management Platform for a University Community \ _Journal of Engineering Science and Technology Review 14(1)_], [JavaScript web platform with MongoDB. Complaint platform for a whole university community that can be adapted to mobile.],
    [5], [Mohammed, Solomon & Nurideen, 2021], [A Web-Based Student's Complaints Management System \ _International Journal of Technology 11(2)_], [Waterfall model; HTML, CSS, PHP, MySQL. At Sunyani Technical University, handled complaints faster and more accurately than the manual method.],
    [6], [Anusiuba et al., 2021], [Design and Implementation of a Tertiary Institution Web-Based Student Complaint Management System \ _International Journal of Software & Hardware Research in Engineering 9(8)_], [HTML, JavaScript, PHP, MySQL; two main modules. Web-based complaint system for a tertiary institution.],
    [7], [Denny et al., 2021], [A Web Portal for Student Grievance Support System \ _IRJET 8(5)_], [Web portal for student grievances. Students file grievances online and get them routed to the right authority.],
    [8], [Tripathi, Srivastava & Singh, 2021], [Effectiveness of Online Grievance Redressal and Management System: A Case Study of IGNOU Learners \ _Indian Journal of Educational Technology 3(2)_], [Online survey of users of IGNOU's iGRAM portal. 67.4% found it effective, but only 44.9% said grievances were solved in reasonable time.],
    [9], [Msosa, 2021], [Service Failure and Complaints Management in Higher Education Institutions \ _International Journal of Research in Business and Social Science 10(3)_], [Quantitative survey of 430 students at 3 South African universities. Most service failures concerned funding and registration; most students were satisfied with complaint handling.],
    [10], [Jin & Aletras, 2021], [Modeling the Severity of Complaints in Social Media \ _NAACL 2021_], [Four severity levels; multi-task transformer models. 55.7 macro F1 on severity; 88.2 on complaint detection.],
    [11], [Arif, Othman, Muhd Zain & Paidi, 2022], [E-Complaint System for UiTM Perlis College Embedded with Gamification \ _Journal of Computing Research and Innovation 7(1)_], [Web system with progress bar, leaderboard and avatars. Usability tested with 33 students and staff.],
    [12], [Al-Waeli & Hassan, 2022], [Student Complaint Management System \ _Applied Information Technology and Computer Science 3(1)_], [Modules for registration, login, posting complaints, document upload and admin. Designed for a university in Yemen that had no complaint system.],
    [13], [Rahman, Azam & Chowdhury, 2022], [Secure Complaint Management System against Women Harassment at Workplace Using Blockchain Technology \ _International Journal of Electrical and Computer Engineering Systems 13(3)_], [Blockchain records with anonymous reporting. Tamper-proof complaint records that protect victims' identities.],
    [14], [Caldeira, Nunes & Ribeiro, 2022], [Classification of Public Administration Complaints \ _SLATE 2022 (OASIcs 104)_], [Compared k-NN, SVM, Naïve Bayes, boosting and transformers. SVM and BERT-based models routed complaints to departments best.],
    [15], [Meshram et al., 2023], [A Survey on Student Grievance Redressal System \ _IJRASET 11(2)_], [Survey of existing grievance systems. Easy-to-use web platform for registering and tracking student complaints.],
    [16], [Idris, Abidin & Willya, 2023], [Justice in Handling Complaints and Its Impact on Satisfaction and Loyalty in Higher Education \ _Perspectives of Science and Education 61(1)_], [Survey of students at private universities. Fair process, outcome and treatment raise satisfaction, which raises loyalty.],
    [17], [Su & Huang, 2023], [A Study on Strengthening the Security of Grievance System Based on Smart Contract \ _Journal of C.C.I.T. 52(2)_], [Smart contract with IPFS, elliptic-curve self-certification and blind signatures. Permanent, tamper-resistant grievance files with privacy protection.],
    [18], [Ali, Azaare, Zhao, Engmann et al., 2024], [Enhancing Service Delivery through an Online Complaints System for Northern Ghana's Tertiary Institutions \ _Journal of Information Systems and Informatics 6(4)_], [Barrier study plus a system built with an iterative waterfall model. Identified what holds back online complaint systems and built one to fix it.],
    [19], [Shama, Aziz & Deya, 2024], [CitySolution: A Complaining Task Distributive Mobile Application for Smart City Corporation Using Deep Learning \ _SoftwareX_], [Two Android apps; image classifier (MobileNet) on 3,000 photos. Photo complaints sorted into 4 categories and sent to authorities automatically.],
    [20], [Dahri & Mohd Yusof, 2024], [Online Damage Complaint Management System for Kolej Kediaman Tun Fatimah \ _Applied Information Technology and Computer Science 5(2)_], [Web system for a student hostel. Students report and track general and electrical damage in hostels.],
    [21], [Li, Shu et al., 2025], [An Intelligent System for Classifying Patient Complaints Using Machine Learning and Natural Language Processing \ _Journal of Medical Internet Research 27_], [Compared 3 classifiers on 2019–2023 hospital complaints. SVM best at sorting complaints into 4 types.],
  )),
  caption: [Summary of the 21 reviewed papers (2019–2025)],
) <tab:litsummary>

== Thematic Review

The papers fall into five themes. Simple web portals are the most common, and smart features such as auto-classification and tamper-proof records appear mostly outside education.

=== Web-based complaint portals for colleges

Most papers in this group build a web portal on a PHP or JavaScript stack with a MySQL or MongoDB database. Mohammed et al. [5] and Anusiuba et al. [6] used HTML, PHP and MySQL with the waterfall model. Mohammed et al. reported faster and more accurate handling than the manual method at Sunyani Technical University. Oguntosin et al. [4] built a JavaScript and MongoDB platform for a whole university community.

Al-Waeli and Hassan [12] designed modules for registration, posting complaints, document upload and admin review for a Yemeni university that had no system at all. Denny et al. [7] and Meshram et al. [15] describe Indian grievance portals that send each complaint to the right authority and let students track it. Dahri and Mohd Yusof [20] narrowed the idea to hostel damage reports. Ali et al. [18] studied why online complaint systems in Northern Ghana's tertiary institutions were not working before building one.

Across the group, the core features repeat: login, a complaint form, an admin panel and status tracking. Few papers measure outcomes such as resolution time.

=== Mobile apps and engagement

Illias et al. [2] replaced paper forms and email at Politeknik Nilai with an Android app that sends push notifications. Usability testing gave a System Usability Scale score of 72. Arif et al. [11] added gamification (a progress bar, a leaderboard and avatars) to a college complaint system and tested it with 33 users. Shama et al. [19] built separate citizen and authority apps, showing a two-sided design that fits a student-and-staff system.

=== Automatic classification and routing

Complaint detection has improved quickly in natural language processing research. Feature-based models reached 79 F1 in 2019 [1], transformers reached 87 in 2020 [3], and a multi-task model reached 88.2 in 2021 [10]. Jin and Aletras [10] also rated complaint severity, which could set priority automatically.

Applied systems use the same ideas to route complaints. Caldeira et al. [14] found that SVM and BERT-based models were best at sending public-sector complaints to the right department. Li et al. [21] found SVM best for hospital complaints. Shama et al. [19] classified photo complaints into four categories with a MobileNet model. None of the college systems in themes 1 and 2 classifies complaints automatically.

=== Security, anonymity and tamper-proof records

Students may not report harassment or ragging if they fear being identified. Rahman et al. [13] used blockchain to store harassment complaints with anonymous reporting. Su and Huang [17] combined smart contracts, IPFS file storage and blind signatures so grievance files cannot be altered and stay private. Both show that trust in the system depends on privacy, but both add heavy infrastructure for a single college.

=== User satisfaction and fairness

Evaluation studies show that going online is not enough. At IGNOU, 67.4% of learners found the online portal effective, but only 44.9% said it solved their grievance in reasonable time [8]. Msosa [9] found most South African students satisfied with complaint handling, though funding and registration failures were common. Idris et al. [16] showed that fair process, outcomes and treatment drive satisfaction, which in turn drives loyalty. Speed and visible feedback matter as much as the portal itself.

== Research Gaps

No single paper reviewed combines online submission, live status tracking, automatic routing, anonymity and deadline-based escalation for a college. CampusVoice is designed to fill that gap.

#figure(
  text(size: 10pt, table(
    columns: (1fr, 1.4fr, 1.4fr),
    table.header([*Gap in the literature*], [*Evidence*], [*How CampusVoice addresses it*]),
    [Students are not told when status changes], [The web portals reviewed describe status tracking but no alerts [5, 6, 12]; only the Android app sends push notifications [2]; IGNOU users rated speed low [8]], [Email or in-app notification at every status change, with a unique complaint ID],
    [Complaints are sorted by hand], [No college system reviewed classifies automatically, though SVM and BERT models work well elsewhere [14, 21]], [Category picked by the student, with a simple text classifier suggesting the right department (future phase)],
    [No deadlines or escalation], [None of the college portals reviewed escalates stalled complaints automatically [5, 6, 12, 15]], [Complaints not resolved within a set number of days are escalated to a higher authority automatically],
    [Students fear being identified], [Anonymity appears only in blockchain systems, which are heavy for one college [13, 17]], [Anonymous complaint option for sensitive issues such as ragging, using ordinary database access control],
    [No measure of resolution quality], [Satisfaction drives loyalty [16], yet the system papers reviewed describe no feedback step after a complaint is closed [4, 5, 6]], [Student rating and comment once a complaint is closed, plus an admin dashboard of resolution times],
    [Separate tools for students and staff], [Separate views for the people who complain and the people who resolve worked well in [19]], [One web app with a student side and a grievance cell (admin) side],
  )),
  caption: [Research gaps and the CampusVoice response],
) <tab:gaps>

== Summary

Research from 2019 to 2025 shows that online complaint systems make student complaints faster to handle and easier to track than verbal reporting [2, 5]. Most college systems, however, stop at a basic portal. They lack notifications, escalation, anonymity and feedback, which the satisfaction studies [8, 9, 16] show students value.

CampusVoice will combine the proven web-portal design with these missing features, and will leave room to add automatic classification later [14, 21]. The next step is the system design: the use-case diagram, database schema and module workflow.
