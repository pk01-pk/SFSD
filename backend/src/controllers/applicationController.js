const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');

const getApplications = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, academic_year, student_id } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student) return error(res, 'Student profile not found.', 404);
      where += ' AND a.student_id = ?'; params.push(student.id);
    } else {
      if (student_id) { where += ' AND a.student_id = ?'; params.push(student_id); }
    }
    if (status)        { where += ' AND a.status = ?';        params.push(status); }
    if (academic_year) { where += ' AND a.academic_year = ?'; params.push(academic_year); }

   const safeLimit  = parseInt(limit) || 20;
    const safeOffset = parseInt(offset) || 0;

    const countRow = await get(`SELECT COUNT(*) AS total FROM applications a ${where}`, params);
    const applications = await all(
      `SELECT a.*, CONCAT(s.first_name,' ',s.last_name) AS student_name,
              s.institution, s.course, fc.name AS fee_category_name
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN fee_categories fc ON a.fee_category_id = fc.id
       ${where} ORDER BY a.submitted_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );
    return paginate(res, applications, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await get(
      `SELECT a.*, CONCAT(s.first_name,' ',s.last_name) AS student_name,
              s.institution, s.course, s.gpa, fc.name AS fee_category_name,
              u.email AS reviewer_email
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN fee_categories fc ON a.fee_category_id = fc.id
       LEFT JOIN users u ON a.reviewed_by = u.id
       WHERE a.id = ?`, [id]
    );
    if (!application) return error(res, 'Application not found.', 404);

    if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student || student.id !== application.student_id) return error(res, 'Access denied.', 403);
    }
    return success(res, { data: application });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const createApplication = async (req, res) => {
  try {
    const { fee_category_id, title, amount_requested, academic_year, semester, reason } = req.body;

    const student = await get(
      'SELECT id, enrollment_status FROM students WHERE user_id = ?', [req.user.id]
    );
    if (!student) return error(res, 'Student profile not found.', 404);
    if (student.enrollment_status !== 'active') {
      return error(res, 'Only active students can submit applications.', 403);
    }

    const duplicate = await get(
      `SELECT id FROM applications WHERE student_id = ? AND fee_category_id = ?
       AND academic_year = ? AND status IN ('pending','under_review')`,
      [student.id, fee_category_id, academic_year]
    );
    if (duplicate) return error(res, 'You already have a pending application for this category and year.', 409);

    const result = await run(
      `INSERT INTO applications
         (student_id, fee_category_id, title, amount_requested, academic_year, semester, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [student.id, fee_category_id, title, amount_requested, academic_year, semester, reason]
    );

    const admins = await all('SELECT id FROM users WHERE role = ?', ['admin']);
    for (const admin of admins) {
      await run(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
        [admin.id, 'New Application', `A new sponsorship application "${title}" has been submitted.`]
      );
    }

    audit(req, 'CREATE_APPLICATION', 'applications', result.insertId);
    const newApp = await get('SELECT * FROM applications WHERE id = ?', [result.insertId]);
    return success(res, { data: newApp }, 'Application submitted successfully.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const reviewApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, amount_approved, admin_notes } = req.body;

    const application = await get('SELECT * FROM applications WHERE id = ?', [id]);
     if (!application) return error(res, 'Application not found.', 404);
    if (application.status === 'cancelled') {
      return error(res, 'A cancelled application cannot be reviewed.', 400);
    }

    // Keep an approved amount only while the application is approved; clear it on reject or under review
    const finalAmount = (status === 'approved' || status === 'partially_approved')
      ? (amount_approved ?? application.amount_approved ?? null)
      : null;

    await run(
      `UPDATE applications SET status = ?,
         amount_approved = ?,
         admin_notes = COALESCE(?, admin_notes),
         reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, finalAmount, admin_notes ?? null, req.user.id, id]
    );

    const studentUser = await get('SELECT user_id FROM students WHERE id = ?', [application.student_id]);
    const messages = {
      approved:           'Your application has been approved!',
      partially_approved: `Your application was partially approved for KES ${amount_approved}.`,
      rejected:           'Your application was not approved at this time.',
      under_review:       'Your application is now under review.'
    };
    await run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, 'Application Update', ?, ?)`,
      [studentUser.user_id, messages[status], status === 'rejected' ? 'warning' : 'success']
    );

    audit(req, 'REVIEW_APPLICATION', 'applications', id, { status, amount_approved });
    const updated = await get('SELECT * FROM applications WHERE id = ?', [id]);
    return success(res, { data: updated }, 'Application reviewed.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!application) return error(res, 'Application not found.', 404);

    if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student || student.id !== application.student_id) return error(res, 'Access denied.', 403);
      if (application.status !== 'pending') return error(res, 'Only pending applications can be cancelled.', 400);
      await run("UPDATE applications SET status = 'cancelled' WHERE id = ?", [id]);
      return success(res, {}, 'Application cancelled.');
    }

    await run('DELETE FROM applications WHERE id = ?', [id]);
    audit(req, 'DELETE_APPLICATION', 'applications', id);
    return success(res, {}, 'Application deleted.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getFeeCategories = async (req, res) => {
  try {
    const categories = await all('SELECT id, name, description FROM fee_categories ORDER BY name');
    return success(res, { data: categories });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getApplications, getApplication, createApplication, reviewApplication, deleteApplication, getFeeCategories };