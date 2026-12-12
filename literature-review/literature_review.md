# Literature Review: Online Student Complaint & Grievance Management Systems

*Project: CampusVoice · Prepared 2026-12-10*
*Online version: https://claude.ai/artifact/35MkUwsWvu7NcVrZHsYyX9*

## Introduction

This review covers published research from 2019 to 2026 on online complaint and grievance management, mainly in colleges and universities. It supports the design of **CampusVoice**, a web-based system that lets students submit complaints online, track their status and receive updates from the administration. Today these complaints are made verbally to teachers or staff.

The papers were found through Google Scholar, IEEE Xplore, Springer, ResearchGate and open-access journals. Search terms included "student complaint management system", "online grievance redressal", "complaint classification machine learning" and "blockchain complaint system". A paper was included if it proposed, built or evaluated a digital complaint or grievance system, or a method used inside one, such as automatic classification or tracking.

## Summary of reviewed papers

This review covers 21 papers published between 2019 and 2025. Thirteen build or evaluate complaint handling in colleges, universities or hostels. Six cover automatic complaint classification, and two cover blockchain security. They are listed oldest first, and the numbers match the References section.

| # | Author(s), year | Title | Venue | Approach | Key finding |
| --- | --- | --- | --- | --- | --- |
| 1 | Preoţiuc-Pietro, Gaman & Aletras, 2019 | Automatically Identifying Complaints in Social Media | ACL 2019 | Twitter complaint dataset across 9 domains; feature-based and neural classifiers | Up to 79 F1 at detecting complaints; dataset made public |
| 2 | Illias, Abdul Hamid & Shaffiei, 2020 | PNSCares: The Android Based Mobile Application to Manage Student Complaints | Bulletin of Electrical Engineering and Informatics 9(3) | Android app, Mobile Application Development Life Cycle, System Usability Scale | Replaced paper forms at Politeknik Nilai; SUS score 72 (good usability) |
| 3 | Jin & Aletras, 2020 | Complaint Identification in Social Media with Transformer Networks | COLING 2020 | Pre-trained transformers combined with linguistic features | Macro F1 up to 87, beating paper 1 by a large margin |
| 4 | Oguntosin et al., 2021 | Development of a Web-Based Complaint Management Platform for a University Community | Journal of Engineering Science and Technology Review 14(1) | JavaScript web platform with MongoDB | Complaint platform for a whole university community that can be adapted to mobile |
| 5 | Mohammed, Solomon & Nurideen, 2021 | A Web-Based Student's Complaints Management System | International Journal of Technology 11(2) | Waterfall model; HTML, CSS, PHP, MySQL | At Sunyani Technical University, handled complaints faster and more accurately than the manual method |
| 6 | Anusiuba et al., 2021 | Design and Implementation of a Tertiary Institution Web-Based Student Complaint Management System | International Journal of Software & Hardware Research in Engineering 9(8) | HTML, JavaScript, PHP, MySQL; two main modules | Web-based complaint system for a tertiary institution |
| 7 | Denny et al., 2021 | A Web Portal for Student Grievance Support System | IRJET 8(5) | Web portal for student grievances | Students file grievances online and get them routed to the right authority |
| 8 | Tripathi, Srivastava & Singh, 2021 | Effectiveness of Online Grievance Redressal and Management System: A Case Study of IGNOU Learners | Indian Journal of Educational Technology 3(2) | Online survey of users of IGNOU's iGRAM portal | 67.4% found it effective, but only 44.9% said grievances were solved in reasonable time |
| 9 | Msosa, 2021 | Service Failure and Complaints Management in Higher Education Institutions | International Journal of Research in Business and Social Science 10(3) | Quantitative survey of 430 students at 3 South African universities | Most service failures concerned funding and registration; most students were satisfied with complaint handling |
| 10 | Jin & Aletras, 2021 | Modeling the Severity of Complaints in Social Media | NAACL 2021 | Four severity levels; multi-task transformer models | 55.7 macro F1 on severity; 88.2 on complaint detection |
| 11 | Arif, Othman, Muhd Zain & Paidi, 2022 | E-Complaint System for UiTM Perlis College Embedded with Gamification | Journal of Computing Research and Innovation 7(1) | Web system with progress bar, leaderboard and avatars | Usability tested with 33 students and staff |
| 12 | Al-Waeli & Hassan, 2022 | Student Complaint Management System | Applied Information Technology and Computer Science 3(1) | Modules for registration, login, posting complaints, document upload and admin | Designed for a university in Yemen that had no complaint system |
| 13 | Rahman, Azam & Chowdhury, 2022 | Secure Complaint Management System against Women Harassment at Workplace Using Blockchain Technology | International Journal of Electrical and Computer Engineering Systems 13(3) | Blockchain records with anonymous reporting | Tamper-proof complaint records that protect victims' identities |
| 14 | Caldeira, Nunes & Ribeiro, 2022 | Classification of Public Administration Complaints | SLATE 2022 (OASIcs 104) | Compared k-NN, SVM, Naïve Bayes, boosting and transformers | SVM and BERT-based models routed complaints to departments best |
| 15 | Meshram et al., 2023 | A Survey on Student Grievance Redressal System | IJRASET 11(2) | Survey of existing grievance systems | Easy-to-use web platform for registering and tracking student complaints |
| 16 | Idris, Abidin & Willya, 2023 | Justice in Handling Complaints and Its Impact on Satisfaction and Loyalty in Higher Education | Perspectives of Science and Education 61(1) | Survey of students at private universities | Fair process, outcome and treatment raise satisfaction, which raises loyalty |
| 17 | Su & Huang, 2023 | A Study on Strengthening the Security of Grievance System Based on Smart Contract | Journal of C.C.I.T. 52(2) | Smart contract with IPFS, elliptic-curve self-certification and blind signatures | Permanent, tamper-resistant grievance files with privacy protection |
| 18 | Ali, Azaare, Zhao, Engmann et al., 2024 | Enhancing Service Delivery through an Online Complaints System for Northern Ghana's Tertiary Institutions | Journal of Information Systems and Informatics 6(4) | Barrier study plus a system built with an iterative waterfall model | Identified what holds back online complaint systems and built one to fix it |
| 19 | Shama, Aziz & Deya, 2024 | CitySolution: A Complaining Task Distributive Mobile Application for Smart City Corporation Using Deep Learning | SoftwareX | Two Android apps; image classifier (MobileNet) on 3,000 photos | Photo complaints sorted into 4 categories and sent to authorities automatically |
| 20 | Dahri & Mohd Yusof, 2024 | Online Damage Complaint Management System for Kolej Kediaman Tun Fatimah | Applied Information Technology and Computer Science 5(2) | Web system for a student hostel | Students report and track general and electrical damage in hostels |
| 21 | Li, Shu et al., 2025 | An Intelligent System for Classifying Patient Complaints Using Machine Learning and Natural Language Processing | Journal of Medical Internet Research 27 | Compared 3 classifiers on 2019–2023 hospital complaints | SVM best at sorting complaints into 4 types |

## Thematic review

The papers fall into five themes. Simple web portals are the most common, and smart features such as auto-classification and tamper-proof records appear mostly outside education.

### 1. Web-based complaint portals for colleges

Most papers in this group build a web portal on a PHP or JavaScript stack with a MySQL or MongoDB database. Mohammed et al. [5] and Anusiuba et al. [6] used HTML, PHP and MySQL with the waterfall model. Mohammed et al. reported faster and more accurate handling than the manual method at Sunyani Technical University. Oguntosin et al. [4] built a JavaScript and MongoDB platform for a whole university community.

Al-Waeli and Hassan [12] designed modules for registration, posting complaints, document upload and admin review for a Yemeni university that had no system at all. Denny et al. [7] and Meshram et al. [15] describe Indian grievance portals that send each complaint to the right authority and let students track it. Dahri and Mohd Yusof [20] narrowed the idea to hostel damage reports. Ali et al. [18] studied why online complaint systems in Northern Ghana's tertiary institutions were not working before building one.

Across the group, the core features repeat: login, a complaint form, an admin panel and status tracking. Few papers measure outcomes such as resolution time.

### 2. Mobile apps and engagement

Illias et al. [2] replaced paper forms and email at Politeknik Nilai with an Android app that sends push notifications. Usability testing gave a System Usability Scale score of 72. Arif et al. [11] added gamification (a progress bar, a leaderboard and avatars) to a college complaint system and tested it with 33 users. Shama et al. [19] built separate citizen and authority apps, showing a two-sided design that fits a student-and-staff system.

### 3. Automatic classification and routing

Complaint detection has improved quickly in natural language processing research. Feature-based models reached 79 F1 in 2019 [1], transformers reached 87 in 2020 [3], and a multi-task model reached 88.2 in 2021 [10]. Jin and Aletras [10] also rated complaint severity, which could set priority automatically.

Applied systems use the same ideas to route complaints. Caldeira et al. [14] found that SVM and BERT-based models were best at sending public-sector complaints to the right department. Li et al. [21] found SVM best for hospital complaints. Shama et al. [19] classified photo complaints into four categories with a MobileNet model. None of the college systems in themes 1 and 2 classifies complaints automatically.

### 4. Security, anonymity and tamper-proof records

Students may not report harassment or ragging if they fear being identified. Rahman et al. [13] used blockchain to store harassment complaints with anonymous reporting. Su and Huang [17] combined smart contracts, IPFS file storage and blind signatures so grievance files cannot be altered and stay private. Both show that trust in the system depends on privacy, but both add heavy infrastructure for a single college.

### 5. User satisfaction and fairness

Evaluation studies show that going online is not enough. At IGNOU, 67.4% of learners found the online portal effective, but only 44.9% said it solved their grievance in reasonable time [8]. Msosa [9] found most South African students satisfied with complaint handling, though funding and registration failures were common. Idris et al. [16] showed that fair process, outcomes and treatment drive satisfaction, which in turn drives loyalty. Speed and visible feedback matter as much as the portal itself.

## Research gaps and how CampusVoice addresses them

No single paper reviewed combines online submission, live status tracking, automatic routing, anonymity and deadline-based escalation for a college. CampusVoice is designed to fill that gap.

| Gap found in the literature | Evidence | How CampusVoice addresses it |
| --- | --- | --- |
| Students are not told when status changes | The web portals reviewed describe status tracking but no alerts [5, 6, 12]; only the Android app sends push notifications [2]; IGNOU users rated speed low [8] | Email or in-app notification at every status change, with a unique complaint ID |
| Complaints are sorted by hand | No college system reviewed classifies automatically, though SVM and BERT models work well elsewhere [14, 21] | Category picked by the student, with a simple text classifier suggesting the right department (future phase) |
| No deadlines or escalation | None of the college portals reviewed escalates stalled complaints automatically [5, 6, 12, 15] | Complaints not resolved within a set number of days are escalated to a higher authority automatically |
| Students fear being identified | Anonymity appears only in blockchain systems, which are heavy for one college [13, 17] | Anonymous complaint option for sensitive issues such as ragging, using ordinary database access control |
| No measure of resolution quality | Satisfaction drives loyalty [16], yet the system papers reviewed describe no feedback step after a complaint is closed [4, 5, 6] | Student rating and comment once a complaint is closed, plus an admin dashboard of resolution times |
| Separate tools for students and staff | Separate views for the people who complain and the people who resolve worked well in [19] | One web app with student, staff and admin roles |

## Conclusion

Research from 2019 to 2025 shows that online complaint systems make student complaints faster to handle and easier to track than verbal reporting [2, 5]. Most college systems, however, stop at a basic portal. They lack notifications, escalation, anonymity and feedback, which the satisfaction studies [8, 9, 16] show students value.

CampusVoice will combine the proven web-portal design with these missing features, and will leave room to add automatic classification later [14, 21]. The next step is the system design: the use-case diagram, database schema and module workflow.

## References

1. D. Preoţiuc-Pietro, M. Gaman and N. Aletras, "Automatically identifying complaints in social media," in *Proc. 57th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, Florence, Italy, 2019, pp. 5008–5019, doi: 10.18653/v1/P19-1495.
2. N. Illias, N. H. Abdul Hamid and Z. A. Shaffiei, "PNSCares: The android based mobile application to manage student complaints," *Bull. Electr. Eng. Informat.*, vol. 9, no. 3, pp. 1276–1283, Jun. 2020, doi: 10.11591/eei.v9i3.2065.
3. M. Jin and N. Aletras, "Complaint identification in social media with transformer networks," in *Proc. 28th Int. Conf. Comput. Linguistics (COLING)*, 2020, pp. 1765–1771, doi: 10.18653/v1/2020.coling-main.157.
4. V. Oguntosin, M. Oluwadurotimi, A. Adoghe, A. Abdulkareem and G. Adeyemi, "Development of a web-based complaint management platform for a university community," *J. Eng. Sci. Technol. Rev.*, vol. 14, no. 1, pp. 150–159, 2021.
5. A.-R. Mohammed, Z. Solomon and D. M. Nurideen, "A web-based student's complaints management system," *Int. J. Technol.*, vol. 11, no. 2, pp. 35–43, 2021.
6. O. I. A. Anusiuba, U. Karim, O. U. Ekwealor and J. O. Igbonekwu, "Design and implementation of a tertiary institution web-based student complaint management system," *Int. J. Softw. Hardw. Res. Eng.*, vol. 9, no. 8, pp. 23–36, Aug. 2021, doi: 10.26821/IJSHRE.9.8.2021.9802.
7. J. Denny, R. Chanda, S. R. Lenka, A. S. Reddy and S. Vallabaneni, "A web portal for student grievance support system," *Int. Res. J. Eng. Technol. (IRJET)*, vol. 8, no. 5, May 2021.
8. U. N. Tripathi, A. K. Srivastava and B. P. Singh, "Effectiveness of online grievance redressal and management system: A case study of IGNOU learners," *Indian J. Educ. Technol.*, vol. 3, no. 2, pp. 92–105, Jul. 2021.
9. S. K. Msosa, "Service failure and complaints management in higher education institutions," *Int. J. Res. Bus. Soc. Sci.*, vol. 10, no. 3, pp. 514–521, 2021.
10. M. Jin and N. Aletras, "Modeling the severity of complaints in social media," in *Proc. 2021 Conf. North Amer. Chapter Assoc. Comput. Linguistics: Human Lang. Technol. (NAACL-HLT)*, 2021, pp. 2264–2274, doi: 10.18653/v1/2021.naacl-main.180.
11. A. N. Arif, M. Othman, N. Muhd Zain and Z. Paidi, "E-complaint system for UiTM Perlis college embedded with gamification," *J. Comput. Res. Innov.*, vol. 7, no. 1, pp. 113–123, Mar. 2022, doi: 10.24191/jcrinn.v7i1.283.
12. W. S. N. Al-Waeli and N. Hassan, "Student complaint management system," *Appl. Inf. Technol. Comput. Sci.*, vol. 3, no. 1, pp. 748–759, 2022.
13. M. Rahman, M. Azam and F. S. Chowdhury, "Secure complaint management system against women harassment at workplace using blockchain technology," *Int. J. Electr. Comput. Eng. Syst.*, vol. 13, no. 3, pp. 209–217, 2022, doi: 10.32985/ijeces.13.3.6.
14. F. Caldeira, L. Nunes and R. Ribeiro, "Classification of public administration complaints," in *Proc. 11th Symp. Lang., Appl. Technol. (SLATE)*, OASIcs vol. 104, 2022, pp. 9:1–9:12, doi: 10.4230/OASIcs.SLATE.2022.9.
15. A. Meshram, V. Palandurkar, H. Zade, A. Masram and N. Manmode, "A survey on student grievance redressal system," *Int. J. Res. Appl. Sci. Eng. Technol. (IJRASET)*, vol. 11, no. 2, Feb. 2023, doi: 10.22214/ijraset.2023.49116.
16. M. Idris, M. Abidin and E. Willya, "Justice in handling complaints and its impact on satisfaction and loyalty in higher education," *Perspect. Sci. Educ.*, vol. 61, no. 1, pp. 24–39, 2023, doi: 10.32744/pse.2023.1.2.
17. P.-C. Su and W.-L. Huang, "A study on strengthening the security of grievance system based on smart contract," *J. C.C.I.T.*, vol. 52, no. 2, Nov. 2023.
18. M. Ali, J. Azaare, W. Zhao, G. M. Engmann *et al.*, "Enhancing service delivery through an online complaints system for Northern Ghana's tertiary institutions," *J. Inf. Syst. Informat.*, vol. 6, no. 4, pp. 2572–2598, 2024, doi: 10.51519/journalisi.v6i4.895.
19. F. Shama, A. Aziz and L. B. M. Deya, "CitySolution: A complaining task distributive mobile application for smart city corporation using deep learning," *SoftwareX*, 2024, doi: 10.1016/j.softx.2024.101829.
20. N. A. Dahri and M. Mohd Yusof, "Online damage complaint management system for Kolej Kediaman Tun Fatimah," *Appl. Inf. Technol. Comput. Sci.*, vol. 5, no. 2, pp. 1316–1330, 2024.
21. X. Li, Q. Shu, C. Kong, J. Wang, G. Li, X. Fang, X. Lou and G. Yu, "An intelligent system for classifying patient complaints using machine learning and natural language processing: Development and validation study," *J. Med. Internet Res.*, vol. 27, e55721, Jan. 2025, doi: 10.2196/55721.

> Note: details for paper 7 were confirmed from the journal listing only; check the full text before final submission.
