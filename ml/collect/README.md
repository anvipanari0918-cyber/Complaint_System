# Collecting real complaints for the classifier

The classifier needs more **real** complaints, written by real students and teachers, before it can get much
more accurate (report §8.4). This folder has everything to collect them with a Google Form.

The form uses **CampusVoice's own 10 categories** and **3 priorities** (Low, Medium, High), so the data
trains a model for CampusVoice directly. In CampusVoice the category decides who handles a complaint, so
predicting the category also predicts the routing.

**Target:** at least **30 complaints per category**, about **300–500** in total. Rare categories (Canteen,
Library, Transport, Examinations, Fees) usually need the most asking.

## 1. Create the form (5 minutes)

**Automatic (recommended):**
1. Open https://script.google.com while signed in to the Google account that should own the form.
2. Click **New project**, delete the sample code, and paste in all of `create_form.gs`.
3. Click **Save**, choose `createComplaintForm` next to the Run button, and click **Run**.
4. Google asks for permission to create forms and spreadsheets: click **Review permissions**, choose
   your account, then **Advanced → Go to project (unsafe) → Allow**. ("Unsafe" only means Google has not
   reviewed your own script.)
5. Open the **Execution log** at the bottom: it shows three links: the link to share, the link to edit
   the form, and the responses spreadsheet.
6. Open the edit link once to check it. If the form says it is not accepting responses, click **Publish**
   (top right) and make sure **Responders: Anyone with the link** is set.

**By hand:** create a blank form at https://forms.google.com and add the questions listed at the end of
this file.

## 2. Share it

Send the share link to classmates, juniors, seniors and teachers (WhatsApp groups work well). A message you
can copy:

> Hi! For our final-year project we're building CampusVoice, an online complaint system for colleges.
> We need real examples of college problems, written in your own words, to train its classifier.
> It's anonymous (no name or email) and takes 1 minute per problem. You can fill it more than once:
> one problem each time. Please don't write anyone's name or contact details. Thank you!
> [form link]

Tips:
- Ask for **different kinds** of problems, not only Wi-Fi and canteen. If a category is low, ask
  specifically: "Any problems with the library, buses or exam results?"
- Do **not** write complaints yourselves or copy them from the internet or from AI tools: the point is
  real wording. (AI-written complaints were tested and did not help: report §8.4.)
- Do not offer rewards per answer; it encourages made-up complaints.

## 3. Check the labels (team)

Respondents sometimes pick the wrong category. In the responses spreadsheet, add two columns at the end,
`reviewed_category` and `reviewed_priority`:
- Two team members read each complaint separately and write the category (exact name from the list) and
  the priority, only where they disagree with the respondent; leave it empty if the respondent's answer
  is right.
- Where the two of you disagree, discuss and agree on one. Note how often you disagreed at first: that
  number goes in the report (it shows how hard the task is even for people).
- Delete any response that is clearly not a real complaint (jokes, tests, spam).

`prepare_collected.py` uses the reviewed label where there is one, otherwise the respondent's.

## 4. Export and prepare

In the responses spreadsheet: **File → Download → Comma-separated values (.csv)**. Then:

```bash
python collect/prepare_collected.py "CampusVoice complaint responses - Form responses 1.csv"
```

It keeps only fully confirmed answers, removes email addresses, phone numbers and roll-number-like codes
(those rows are marked `needs_review = yes`: read them), drops duplicates and very short answers, and
writes `collect/collected/complaints.csv`. It also prints how many complaints each category has and how
many more it needs.

The `collected/` folder is git-ignored: responses stay off the public GitHub repository.

## 5. Send it

Upload `collect/collected/complaints.csv` (or the raw CSV export) in the chat with Claude. It will then
train and test a CampusVoice category and priority model on it, with the same honest method as before:
real complaints only, grouped cross-validation, results written into report §8.4.

## The questions (for making the form by hand)

1. **Are you a student or a teacher/staff member?** Multiple choice, required: Student / Teacher or staff.
2. **Describe the problem.** Paragraph, required, at least 20 characters. Help text: "Write it as you
   would write a complaint to the college, in English. One problem per response."
3. **Which category fits best?** Multiple choice, required:
   Academics (teaching, timetable, attendance, syllabus) · Hostel (rooms, mess, water, electricity in
   hostels) · Infrastructure (classrooms, labs, furniture, Wi-Fi, washrooms) · Library (books, timings,
   library systems) · Canteen (food quality, hygiene, prices) · Transport (college buses, routes, timings) ·
   Ragging/Harassment (describe the problem in general terms only) · Examinations (exam schedule, results,
   revaluation, hall tickets) · Fees (fee payment, receipts, scholarships, refunds) · Other.
4. **How serious is it?** Multiple choice, required: Low: an inconvenience, can wait about a week ·
   Medium: affects studies or daily life, should be fixed within a few days · High: serious, or affects
   safety or health, needs action within 1–2 days.
5. **Please confirm.** Checkboxes, all three required: This is a real problem I faced or saw at college ·
   I have not written any names, roll numbers or contact details · I agree that this anonymous text can be
   used in the CampusVoice project and its report.

Settings: do not collect email addresses; do not limit to one response; form description as in
`create_form.gs` (says it is anonymous, not a reporting channel, and gives the anti-ragging helpline
1800-180-5522).
