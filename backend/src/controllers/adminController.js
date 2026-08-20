const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');

const getDashboard = async (req, res) => {
  try {
    const students    = await get("SELECT COUNT(*) AS count FROM users WHERE role = 'student'");
    const donors      = await get("SELECT COUNT(*) AS count FROM users WHERE role = 'donor'");
    const pendingApps = await get("SELECT COUNT(*) AS count FROM applications WHERE status IN ('pending','under_review')");
    const activeSpons = await get("SELECT COUNT(*) AS count FROM sponsorships WHERE status = 'active'");
    const totalFunds  = await get("SELECT IFNULL(SUM(amount),0) AS total FROM donations WHERE payment_status='completed'");

    const recentApps = await all(
      `SELECT a.id, a.title, a.amount_requested, a.status, a.submitted_at,
              CONCAT(s.first_name,' ',s.last_name) AS student_name
       FROM applications a JOIN students s ON a.student_id = s.id
       ORDER BY a.submitted_at DESC LIMIT 5`
    );
    const recentDonations = await all(
      `SELECT don.id, don.amount, don.currency, don.payment_method, don.created_at,
              CONCAT(d.first_name,' ',d.last_name) AS donor_name, d.is_anonymous
       FROM donations don JOIN donors d ON don.donor_id = d.id
       ORDER BY don.created_at DESC LIMIT 5`
    );

    return success(res, {
      data: {
        totals: {
          students: students.count, donors: donors.count,
          pending_applications: pendingApps.count,
          active_sponsorships: activeSpons.count,
          total_funds_raised: totalFunds.total
        },
        recent_applications: recentApps,
        recent_donations: recentDonations
      }
    });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, is_active } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (role)      { where += ' AND role = ?';     params.push(role); }
    if (search)    { where += ' AND email LIKE ?';  params.push(`%${search}%`); }
    if (is_active !== undefined) { where += ' AND is_active = ?'; params.push(parseInt(is_active)); }

    const safeLimit  = parseInt(limit) || 20;
    const safeOffset = parseInt(offset) || 0;

    const countRow = await get(`SELECT COUNT(*) AS total FROM users ${where}`, params);
    const users    = await all(
      `SELECT id, email, role, is_active, created_at FROM users
       ${where} ORDER BY created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );
    return paginate(res, users, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const toggleUserActive = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await get('SELECT id, is_active, role FROM users WHERE id = ?', [id]);
    if (!user) return error(res, 'User not found.', 404);
    if (user.role === 'admin') return error(res, 'Cannot deactivate admin accounts this way.', 403);

    const newStatus = user.is_active ? 0 : 1;
    await run('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, id]);
    audit(req, newStatus ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'users', id);
    return success(res, { data: { is_active: newStatus } },
      `User ${newStatus ? 'activated' : 'deactivated'}.`);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const rejectUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await get('SELECT id, role, email, is_active FROM users WHERE id = ?', [id]);
    if (!user) return error(res, 'User not found.', 404);
    if (user.role === 'admin') return error(res, 'Cannot reject admin accounts.', 403);
    if (user.is_active) return error(res, 'Cannot reject an already-active account. Deactivate it instead.', 400);

    if (user.role === 'student') {
      await run('DELETE FROM students WHERE user_id = ?', [id]);
    } else if (user.role === 'donor') {
      await run('DELETE FROM donors WHERE user_id = ?', [id]);
    }
    await run('DELETE FROM notifications WHERE user_id = ?', [id]);
    await run('DELETE FROM users WHERE id = ?', [id]);

    audit(req, 'REJECT_USER', 'users', id, { email: user.email, role: user.role });
    return success(res, {}, 'Registration rejected and removed.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getFeeCategories = async (req, res) => {
  try {
    const categories = await all('SELECT * FROM fee_categories ORDER BY name');
    return success(res, { data: categories });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const createFeeCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return error(res, 'Name is required.', 400);
    const result   = await run('INSERT INTO fee_categories (name, description) VALUES (?, ?)', [name, description]);
    const category = await get('SELECT * FROM fee_categories WHERE id = ?', [result.insertId]);
    audit(req, 'CREATE_FEE_CATEGORY', 'fee_categories', result.insertId);
    return success(res, { data: category }, 'Fee category created.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateFeeCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active } = req.body;
    await run(
      `UPDATE fee_categories SET
         name = COALESCE(?, name), description = COALESCE(?, description),
         is_active = COALESCE(?, is_active) WHERE id = ?`,
      [name ?? null, description ?? null, is_active ?? null, id]
    );
    const updated = await get('SELECT * FROM fee_categories WHERE id = ?', [id]);
    if (!updated) return error(res, 'Category not found.', 404);
    return success(res, { data: updated }, 'Category updated.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, user_id, resource, action } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (user_id)  { where += ' AND al.user_id = ?';   params.push(user_id); }
    if (resource) { where += ' AND al.resource = ?';   params.push(resource); }
    if (action)   { where += ' AND al.action LIKE ?';  params.push(`%${action}%`); }

   const safeLimit  = parseInt(limit) || 50;
    const safeOffset = parseInt(offset) || 0;

    const countRow = await get(`SELECT COUNT(*) AS total FROM audit_logs al ${where}`, params);
    const logs     = await all(
      `SELECT al.*, u.email FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ${where} ORDER BY al.created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );
    return paginate(res, logs, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const broadcastNotification = async (req, res) => {
  try {
    const { title, message, role, type = 'info' } = req.body;
    if (!title || !message) return error(res, 'Title and message are required.', 400);

    const users = role
      ? await all('SELECT id FROM users WHERE role = ? AND is_active = 1', [role])
      : await all('SELECT id FROM users WHERE is_active = 1');

    for (const u of users) {
      await run('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [u.id, title, message, type]);
    }
    audit(req, 'BROADCAST_NOTIFICATION', 'notifications', null, { role, recipients: users.length });
    return success(res, { data: { recipients: users.length } },
      `Notification sent to ${users.length} users.`);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const exportReport = async (req, res) => {
  try {
    const rows = await all(
      `SELECT a.id, a.title, a.amount_approved, a.status, a.submitted_at,
              CONCAT(s.first_name,' ',s.last_name) AS student_name,
              CONCAT(d.first_name,' ',d.last_name) AS donor_name
       FROM applications a
       JOIN students s ON a.student_id = s.id
       LEFT JOIN sponsorships sp ON sp.application_id = a.id
       LEFT JOIN donors d ON sp.donor_id = d.id
       ORDER BY a.submitted_at DESC`
    );

    const header = ['ID', 'Title', 'Student', 'Donor', 'Amount Approved', 'Status', 'Submitted At'];
    const csvRows = rows.map(r => [
      r.id, r.title, r.student_name, r.donor_name || 'Unmatched',
      r.amount_approved, r.status, r.submitted_at
    ]);
    const csv = [header, ...csvRows]
      .map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    audit(req, 'EXPORT_REPORT', 'applications', null, { rows: rows.length });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sfsd-report.csv"');
    return res.send(csv);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getDashboard, getUsers, toggleUserActive, rejectUser,
  getFeeCategories, createFeeCategory, updateFeeCategory,
  getAuditLogs, broadcastNotification, exportReport
};