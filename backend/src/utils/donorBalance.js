const { get } = require('../config/database');

// Confirmed money a donor has given, minus what is already matched to students
async function getDonorBalance(donorId) {
  const paid = await get(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM donations
     WHERE donor_id = ? AND payment_status = 'completed'`,
    [donorId]
  );
  const alloc = await get(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM sponsorships
     WHERE donor_id = ? AND status IN ('active', 'completed')`,
    [donorId]
  );
  const confirmed = Number(paid.total);
  const allocated = Number(alloc.total);
  return { confirmed, allocated, available: Math.max(confirmed - allocated, 0) };
}

module.exports = { getDonorBalance };