/**
 * CampusVoice: creates the Google Form (and its response spreadsheet) for collecting real
 * complaints to train the complaint classifier (report §8.4, ml/collect/README.md).
 *
 * How to run: open https://script.google.com, click "New project", paste this whole file in place of
 * the sample code, click Run (choose createComplaintForm), allow access when Google asks, then open
 * View > Logs (or the Execution log) for the two links.
 */
const CATEGORIES = [
  ["Academics", "teaching, timetable, attendance, syllabus"],
  ["Hostel", "rooms, mess, water, electricity in hostels"],
  ["Infrastructure", "classrooms, labs, furniture, Wi-Fi, washrooms"],
  ["Library", "books, timings, library systems"],
  ["Canteen", "food quality, hygiene, prices"],
  ["Transport", "college buses, routes, timings"],
  ["Ragging/Harassment", "ragging, harassment, bullying (describe the problem in general terms only)"],
  ["Examinations", "exam schedule, results, revaluation, hall tickets"],
  ["Fees", "fee payment, receipts, scholarships, refunds"],
  ["Other", "anything that does not fit above"],
];

const PRIORITIES = [
  "Low: an inconvenience, can wait about a week",
  "Medium: affects studies or daily life, should be fixed within a few days",
  "High: serious, or affects safety or health, needs action within 1–2 days",
];

function createComplaintForm() {
  const form = FormApp.create("Campus complaints for a student project (anonymous)");
  form.setDescription(
    "We are final-year students building CampusVoice, an online complaint system for colleges, as our " +
    "college project. We are collecting real complaints, written the way students and teachers actually " +
    "write them, to teach the system to suggest the right category.\n\n" +
    "• It is anonymous: we do not collect your name or email.\n" +
    "• Please describe a real problem you faced or saw at college (past or present).\n" +
    "• Do NOT write names, roll numbers, phone numbers or anything that identifies a person.\n" +
    "• This form is not a way to report a problem: nothing will be fixed from it. To report ragging, use " +
    "your college's anti-ragging committee or the national anti-ragging helpline 1800-180-5522.\n\n" +
    "The answers are used only for this project and its report. You can submit the form more than once " +
    "for different problems."
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setShowLinkToRespondAgain(true);
  form.setConfirmationMessage("Thank you! You can submit another problem with the link below.");

  form.addMultipleChoiceItem()
    .setTitle("Are you a student or a teacher/staff member?")
    .setChoiceValues(["Student", "Teacher or staff"])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle("Describe the problem")
    .setHelpText("Write it as you would write a complaint to the college, in English. One problem per " +
                 "response. At least one full sentence. Example: \"The projector in room 204 has not " +
                 "worked for two weeks, so teachers cannot show slides.\"")
    .setValidation(FormApp.createParagraphTextValidation()
      .requireTextLengthGreaterThanOrEqualTo(20)
      .setHelpText("Please write at least one full sentence (20 characters or more).")
      .build())
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle("Which category fits best?")
    .setChoiceValues(CATEGORIES.map(([name, hint]) => `${name} (${hint})`))
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle("How serious is it?")
    .setChoiceValues(PRIORITIES)
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle("Please confirm")
    .setChoiceValues([
      "This is a real problem I faced or saw at college",
      "I have not written any names, roll numbers or contact details",
      "I agree that this anonymous text can be used in the CampusVoice project and its report",
    ])
    .setValidation(FormApp.createCheckboxValidation().requireSelectAtLeast(3).build())
    .setRequired(true);

  const sheet = SpreadsheetApp.create("CampusVoice complaint responses");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  if (typeof form.setPublished === "function") form.setPublished(true);

  Logger.log("Share this link: " + form.getPublishedUrl());
  Logger.log("Edit the form:   " + form.getEditUrl());
  Logger.log("Responses sheet: " + sheet.getUrl());
}
