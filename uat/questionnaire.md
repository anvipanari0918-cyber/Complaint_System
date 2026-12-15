# CampusVoice: questionnaire after the tasks

Participant code (S1, T1, A1 …): ________  Role: Student / Staff / Admin  Device: Phone / Laptop

## Part A: System Usability Scale

The ten standard statements of the System Usability Scale [J. Brooke, 1996; report reference 24],
with "system" read as "website". Tick one box for each: 1 = strongly disagree, 5 = strongly agree.
Answer every statement; if you are not sure, tick 3.

| # | Statement | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | I think that I would like to use this website frequently. | | | | | |
| 2 | I found the website unnecessarily complex. | | | | | |
| 3 | I thought the website was easy to use. | | | | | |
| 4 | I think that I would need the support of a technical person to be able to use this website. | | | | | |
| 5 | I found the various functions in this website were well integrated. | | | | | |
| 6 | I thought there was too much inconsistency in this website. | | | | | |
| 7 | I would imagine that most people would learn to use this website very quickly. | | | | | |
| 8 | I found the website very cumbersome to use. | | | | | |
| 9 | I felt very confident using the website. | | | | | |
| 10 | I needed to learn a lot of things before I could get going with this website. | | | | | |

## Part B: Open questions

1. What did you like most?
2. What was confusing or annoying?
3. Is anything missing that you would need to use this for a real complaint?

## CSV columns for `uat/score.js`

One row per participant. Task columns hold `pass`, `fail` or are empty if the person did not do that task.
Times are in seconds.

```
code,role,device,s1,s2,s2_seconds,s3,s4,s5,s6,t1,t2,t3,t4,a1,a2,a3,a4,sus1,sus2,sus3,sus4,sus5,sus6,sus7,sus8,sus9,sus10,liked,confusing,missing
```
