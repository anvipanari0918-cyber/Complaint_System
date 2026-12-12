// Complaint codes CV-YYYY-NNNNNN, numbered from 1 each year (BR-1).
// Must be called inside a transaction so the counter and the complaint are saved together.
function formatCode(year, number) {
  return `CV-${year}-${String(number).padStart(6, "0")}`;
}

// One atomic statement creates the year's row or increments it, and locks the row until the
// transaction ends, so two complaints submitted at the same moment never get the same number.
// (Prisma's upsert reads first and then writes, which fails when the year's row does not exist yet.)
async function nextComplaintCode(tx, date = new Date()) {
  const year = date.getFullYear();
  await tx.$executeRaw`INSERT INTO complaint_counters (year, lastNumber) VALUES (${year}, 1)
    ON DUPLICATE KEY UPDATE lastNumber = lastNumber + 1`;
  const counter = await tx.complaintCounter.findUnique({ where: { year } });
  return formatCode(year, counter.lastNumber);
}

module.exports = { formatCode, nextComplaintCode };
