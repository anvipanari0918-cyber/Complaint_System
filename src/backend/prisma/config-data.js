// Real configuration shared by the demo seed (seed.js) and the production setup
// (scripts/setup-production.js): complaint categories (report §3.4, BR-4) and deadlines (BR-3).
const SLA = [
  { priority: "HIGH", resolutionDays: 2 },
  { priority: "MEDIUM", resolutionDays: 5 },
  { priority: "LOW", resolutionDays: 7 },
];

// staff: key from STAFF, "admin" for the grievance cell, or null for manual assignment.
const CATEGORIES = [
  { name: "Academics", description: "Teaching, timetable, attendance, syllabus", defaultPriority: "MEDIUM", staff: "academic" },
  { name: "Hostel", description: "Rooms, mess, water, electricity in hostels", defaultPriority: "MEDIUM", staff: "warden" },
  { name: "Infrastructure", description: "Classrooms, labs, furniture, Wi-Fi, washrooms", defaultPriority: "MEDIUM", staff: "estate" },
  { name: "Library", description: "Books, timings, library systems", defaultPriority: "LOW", staff: "librarian" },
  { name: "Canteen", description: "Food quality, hygiene, prices", defaultPriority: "LOW", staff: "estate" },
  { name: "Transport", description: "College buses, routes, timings", defaultPriority: "MEDIUM", staff: "transport" },
  { name: "Ragging/Harassment", description: "Ragging, harassment, bullying. Goes straight to the grievance cell.", defaultPriority: "HIGH", isSensitive: true, staff: "admin" },
  { name: "Examinations", description: "Exam schedule, results, revaluation, hall tickets", defaultPriority: "MEDIUM", staff: "exam" },
  { name: "Fees", description: "Fee payment, receipts, scholarships, refunds", defaultPriority: "MEDIUM", staff: "accounts" },
  { name: "Other", description: "Anything that does not fit another category", defaultPriority: "LOW", staff: null },
];

module.exports = { SLA, CATEGORIES };
