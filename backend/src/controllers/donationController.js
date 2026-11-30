const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');

const generateReceipt = () =>
  `RCP-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

const getDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, donor_id, student_id } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (req.user.role === 'donor') {
      const donor = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
      if (!donor) return error(res, 'Donor profile not found.', 404);
      where += ' AND don.donor_id = ?'; params.push(donor.id);
    } else if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student) return error(res, 'Student profile not found.', 404);
      where += ' AND don.student_id = ?'; params.push(student.id);
    } else {
      if (donor_id)   { where += ' AND don.donor_id = ?';   params.push(donor_id); }
      if (student_id) { where += ' AND don.student_id = ?'; params.push(student_id); }
    }
    if (status) { where += ' AND don.payment_status = ?'; params.push(status); }

    const safeLimit  = parseInt(limit) || 20;
    const safeOffset = parseInt(offset) || 0;
    const countRow = await get(`SELECT COUNT(*) AS total FROM donations don ${where}`, params);
    const donations = await all(
      `SELECT don.*, CONCAT(d.first_name,' ',d.last_name) AS donor_name, d.is_anonymous,
              CONCAT(s.first_name,' ',s.last_name) AS student_name
       FROM donations don
       JOIN donors d ON don.donor_id = d.id
       LEFT JOIN students s ON don.student_id = s.id
       ${where} ORDER BY don.created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );

    if (req.user.role !== 'admin') {
      donations.forEach(d => { if (d.is_anonymous) d.donor_name = 'Anonymous'; });
    }
    return paginate(res, donations, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const createDonation = async (req, res) => {
  try {
    const { sponsorship_id, student_id, amount, currency = 'KES',
            payment_method, transaction_reference, notes, is_anonymous } = req.body;

    let donorId;
    if (req.user.role === 'donor') {
      const donor = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
      if (!donor) return error(res, 'Donor profile not found.', 404);
      donorId = donor.id;
    } else {
      if (!req.body.donor_id) return error(res, 'donor_id is required.', 400);
      donorId = req.body.donor_id;
    }

    const receipt = generateReceipt();
    const result = await run(
      `INSERT INTO donations
         (sponsorship_id, donor_id, student_id, amount, currency, payment_method,
          transaction_reference, notes, receipt_number, is_anonymous, payment_status, payment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [sponsorship_id || null, donorId, student_id || null, amount, currency,
       payment_method || null, transaction_reference || null, notes || null,
       receipt, is_anonymous ? 1 : 0]
    );

    // Tell the donor what happens next, and alert the administrators
    if (req.user.role === 'donor') {
      await run(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
        [req.user.id, 'Donation recorded',
         `Your donation of ${currency} ${amount} has been recorded. Please allow 48 hours for an administrator to confirm it.`]
      );
    }
    const admins = await all('SELECT id FROM users WHERE role = ?', ['admin']);
    for (const admin of admins) {
      await run(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
        [admin.id, 'Donation awaiting confirmation',
         `A donation of ${currency} ${amount} (reference: ${transaction_reference || 'none'}) needs to be confirmed.`]
      );
    }

    audit(req, 'CREATE_DONATION', 'donations', result.insertId, { amount, payment_method });
    const donation = await get('SELECT * FROM donations WHERE id = ?', [result.insertId]);
    return success(res, { data: donation }, 'Donation recorded.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const confirmDonation = async (req, res) => {
  try {
    const { id } = req.params;
    const donation = await get('SELECT * FROM donations WHERE id = ?', [id]);
    if (!donation) return error(res, 'Donation not found.', 404);
    if (donation.payment_status === 'completed') {
      return error(res, 'This donation has already been confirmed.', 400);
    }

    await run("UPDATE donations SET payment_status = 'completed', payment_date = NOW() WHERE id = ?", [id]);
    await run('UPDATE donors SET total_donated = total_donated + ? WHERE id = ?',
      [donation.amount, donation.donor_id]);

    const dUser = await get('SELECT user_id FROM donors WHERE id = ?', [donation.donor_id]);
    await run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
      [dUser.user_id, 'Payment Confirmed',
       `Your donation of ${donation.currency} ${donation.amount} (Receipt: ${donation.receipt_number}) has been confirmed.`]
    );

    if (donation.student_id) {
      const sUser = await get('SELECT user_id FROM students WHERE id = ?', [donation.student_id]);
      if (sUser) {
        await run(
          `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
          [sUser.user_id, 'Funds Received',
           `A donation of ${donation.currency} ${donation.amount} has been received for your account.`]
        );
      }
    }

    audit(req, 'CONFIRM_DONATION', 'donations', id);
    const updated = await get('SELECT * FROM donations WHERE id = ?', [id]);
    return success(res, { data: updated }, 'Donation confirmed.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getDonationSummary = async (req, res) => {
  try {
    const summary = await get(
      `SELECT COUNT(*) AS total_donations,
              IFNULL(SUM(CASE WHEN payment_status='completed' THEN amount ELSE 0 END), 0) AS total_confirmed,
              IFNULL(SUM(CASE WHEN payment_status='pending'   THEN amount ELSE 0 END), 0) AS total_pending,
              COUNT(DISTINCT donor_id) AS unique_donors
       FROM donations`
    );
    const byMethod = await all(
      `SELECT payment_method, COUNT(*) AS count, IFNULL(SUM(amount), 0) AS total
       FROM donations WHERE payment_status = 'completed' GROUP BY payment_method`
    );
    const monthly = await all(
      `SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, IFNULL(SUM(amount), 0) AS total
       FROM donations WHERE payment_status = 'completed'
       GROUP BY month ORDER BY month DESC LIMIT 12`
    );
    return success(res, { data: { ...summary, by_method: byMethod, monthly } });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getDonations, createDonation, confirmDonation, getDonationSummary };