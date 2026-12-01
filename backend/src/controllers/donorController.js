const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');
const { getDonorBalance } = require('../utils/donorBalance');

const getAllDonors = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, org_type } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (search) {
      where += ' AND (d.first_name LIKE ? OR d.last_name LIKE ? OR d.organization LIKE ? OR u.email LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    if (org_type) { where += ' AND d.organization_type = ?'; params.push(org_type); }

 const safeLimit  = parseInt(limit) || 20;
    const safeOffset = parseInt(offset) || 0;

    const countRow = await get(
      `SELECT COUNT(*) AS total FROM donors d JOIN users u ON d.user_id = u.id ${where}`, params
    );
    const donors = await all(
      `SELECT d.*, u.email, u.is_active
       FROM donors d JOIN users u ON d.user_id = u.id
       ${where} ORDER BY d.total_donated DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );
    return paginate(res, donors, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getMyProfile = async (req, res) => {
  try {
    const donor = await get(
      'SELECT d.*, u.email FROM donors d JOIN users u ON d.user_id = u.id WHERE d.user_id = ?',
      [req.user.id]
    );
    if (!donor) return error(res, 'Donor profile not found.', 404);

    const stats = await get(
      `SELECT COUNT(*) AS total_sponsorships,
              SUM(status = 'active') AS active_sponsorships,
              IFNULL(SUM(amount), 0) AS total_pledged
       FROM sponsorships WHERE donor_id = ?`, [donor.id]
    );
    const payStats = await get(
      `SELECT COUNT(*) AS total_payments, IFNULL(SUM(amount), 0) AS total_paid
       FROM donations WHERE donor_id = ? AND payment_status = 'completed'`, [donor.id]
    );
    const balance = await getDonorBalance(donor.id);
    return success(res, { data: { ...donor, stats: { ...stats, ...payStats }, balance } });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getDonor = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role === 'donor') {
      const self = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
      if (!self || self.id !== parseInt(id)) return error(res, 'Access denied.', 403);
    }
    const donor = await get(
      'SELECT d.*, u.email FROM donors d JOIN users u ON d.user_id = u.id WHERE d.id = ?', [id]
    );
    if (!donor) return error(res, 'Donor not found.', 404);
    return success(res, { data: donor });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { first_name, last_name, phone, organization, organization_type, website, bio, is_anonymous } = req.body;
    await run(
      `UPDATE donors SET
         first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name),
         phone = COALESCE(?, phone), organization = COALESCE(?, organization),
         organization_type = COALESCE(?, organization_type), website = COALESCE(?, website),
         bio = COALESCE(?, bio), is_anonymous = COALESCE(?, is_anonymous)
       WHERE user_id = ?`,
      [first_name ?? null, last_name ?? null, phone ?? null, organization ?? null,
       organization_type ?? null, website ?? null, bio ?? null, is_anonymous ?? null, req.user.id]
    );
    audit(req, 'UPDATE_PROFILE', 'donors');
    const updated = await get('SELECT * FROM donors WHERE user_id = ?', [req.user.id]);
    return success(res, { data: updated }, 'Profile updated.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getMyStudents = async (req, res) => {
  try {
    const donor = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
    if (!donor) return error(res, 'Donor profile not found.', 404);
    const students = await all(
      `SELECT s.id, s.first_name, s.last_name, s.institution, s.course,
              sp.amount, sp.status, sp.academic_year, sp.start_date
       FROM sponsorships sp JOIN students s ON sp.student_id = s.id
       WHERE sp.donor_id = ? AND sp.status = 'active'`, [donor.id]
    );
    return success(res, { data: students });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getAllDonors, getMyProfile, getDonor, updateMyProfile, getMyStudents };