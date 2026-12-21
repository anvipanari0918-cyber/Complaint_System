// Real configuration shared by the test fixtures (test-seed.js) and the production setup
// (scripts/setup-production.js): complaint categories (report §3.4, BR-4) and deadlines (BR-3).
const SLA = [
  { priority: "HIGH", resolutionDays: 2 },
  { priority: "MEDIUM", resolutionDays: 5 },
  { priority: "LOW", resolutionDays: 7 },
];

// owner: "admin" = the category goes to the first grievance cell admin (FR-21); null = an admin
// assigns each complaint by hand (FR-22). There is no staff role (removed 2026-12-21).
const CATEGORIES = [
  { name: "Academics", description: "Teaching, timetable, attendance, syllabus", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Hostel", description: "Rooms, mess, water, electricity in hostels", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Infrastructure", description: "Classrooms, labs, furniture, Wi-Fi, washrooms", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Library", description: "Books, timings, library systems", defaultPriority: "LOW", owner: "admin" },
  { name: "Canteen", description: "Food quality, hygiene, prices", defaultPriority: "LOW", owner: "admin" },
  { name: "Transport", description: "College buses, routes, timings", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Ragging/Harassment", description: "Ragging, harassment, bullying. Goes straight to the grievance cell.", defaultPriority: "HIGH", isSensitive: true, owner: "admin" },
  { name: "Examinations", description: "Exam schedule, results, revaluation, hall tickets", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Fees", description: "Fee payment, receipts, scholarships, refunds", defaultPriority: "MEDIUM", owner: "admin" },
  { name: "Other", description: "Anything that does not fit another category", defaultPriority: "LOW", owner: null },
];

module.exports = { SLA, CATEGORIES };
