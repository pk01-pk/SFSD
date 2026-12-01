const { run, get, all } = require('../config/database');
const { success, error } = require('../utils/response');

// Totals only. No names or personal details are exposed.
const getPublicStats = async (req, res) => {
  try {
    const students = await get(
      `SELECT COUNT(DISTINCT student_id) AS total FROM sponsorships
       WHERE status IN ('active', 'completed')`
    );
    const donors = await get(
      `SELECT COUNT(*) AS total FROM donors d
       JOIN users u ON d.user_id = u.id WHERE u.is_active = 1`
    );
    const raised = await get(
      `SELECT IFNULL(SUM(amount), 0) AS total FROM donations
       WHERE payment_status = 'completed'`
    );
    const apps = await get(
      `SELECT
         IFNULL(SUM(status IN ('approved', 'partially_approved')), 0) AS approved,
         IFNULL(SUM(status IN ('approved', 'partially_approved', 'rejected')), 0) AS decided
       FROM applications`
    );

    const decided = Number(apps.decided);
    const approvalRate = decided > 0 ? Math.round((Number(apps.approved) / decided) * 100) : null;

    return success(res, {
      data: {
        students_supported: Number(students.total),
        active_donors: Number(donors.total),
        funds_raised: Number(raised.total),
        approval_rate: approvalRate,
      },
    });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const sendContact = async (req, res) => {
  try {
    const name = String(req.body.name).trim();
    const email = String(req.body.email).trim();
    const message = String(req.body.message).trim();

    await run(
      'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );

    const preview = `${name} (${email}): ${message}`.slice(0, 400);
    const admins = await all('SELECT id FROM users WHERE role = ?', ['admin']);
    for (const admin of admins) {
      await run(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
        [admin.id, 'New contact message', preview]
      );
    }

    return success(res, {}, 'Message received.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// Admin only: list stored contact messages (newest first)
const getContactMessages = async (req, res) => {
  try {
    const messages = await all(
      `SELECT id, name, email, message, created_at FROM contact_messages
       ORDER BY created_at DESC LIMIT 100`
    );
    return success(res, { data: messages });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// Admin only: remove a handled message
const deleteContactMessage = async (req, res) => {
  try {
    await run('DELETE FROM contact_messages WHERE id = ?', [parseInt(req.params.id) || 0]);
    return success(res, {}, 'Message deleted.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getPublicStats, sendContact, getContactMessages, deleteContactMessage };