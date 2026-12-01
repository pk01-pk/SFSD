const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');

const getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status, faculty } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    const params = [];
    let where = 'WHERE 1=1';

    if (search) {
      where += ' AND (s.first_name LIKE ? OR s.last_name LIKE ? OR s.student_number LIKE ? OR u.email LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    if (status)  { where += ' AND s.enrollment_status = ?'; params.push(status); }
    if (faculty) { where += ' AND s.faculty = ?';           params.push(faculty); }

    const countRow = await get(
      `SELECT COUNT(*) AS total FROM students s JOIN users u ON s.user_id = u.id ${where}`, params
    );
    const students = await all(
      `SELECT s.*, u.email, u.is_active
       FROM students s JOIN users u ON s.user_id = u.id
       ${where} ORDER BY s.created_at DESC LIMIT ${limitNum} OFFSET ${offset}`,
      params
    );
    return paginate(res, students, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getMyProfile = async (req, res) => {
  try {
    const student = await get(
      'SELECT s.*, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE s.user_id = ?',
      [req.user.id]
    );
    if (!student) return error(res, 'Student profile not found.', 404);

    const stats = await get(
      `SELECT COUNT(*) AS total_applications,
              SUM(status = 'approved') AS approved,
              SUM(status = 'pending')  AS pending,
              IFNULL(SUM(amount_approved), 0) AS total_received
       FROM applications WHERE student_id = ?`,
      [student.id]
    );
    return success(res, { data: { ...student, stats } });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role === 'student') {
      const self = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!self || self.id !== parseInt(id)) return error(res, 'Access denied.', 403);
    }

    const student = await get(
      `SELECT s.*, u.email, u.is_active
       FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = ?`, [id]
    );
    if (!student) return error(res, 'Student not found.', 404);

    const stats = await get(
      `SELECT COUNT(*) AS total_applications,
              SUM(status = 'approved') AS approved,
              SUM(status = 'pending')  AS pending,
              IFNULL(SUM(amount_approved), 0) AS total_received
       FROM applications WHERE student_id = ?`, [id]
    );
    return success(res, { data: { ...student, stats } });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const {
      first_name, last_name, phone, date_of_birth, gender, nationality,
      institution, faculty, course, year_of_study, gpa,
      guardian_name, guardian_phone, guardian_relationship,
      bank_name, bank_account, bank_branch, mpesa_number, bio,
      disability_status, disability_description
    } = req.body;

    await run(
      `UPDATE students SET
         first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name),
         phone = COALESCE(?, phone), date_of_birth = COALESCE(?, date_of_birth),
         gender = COALESCE(?, gender), nationality = COALESCE(?, nationality),
         institution = COALESCE(?, institution), faculty = COALESCE(?, faculty),
         course = COALESCE(?, course), year_of_study = COALESCE(?, year_of_study),
         gpa = COALESCE(?, gpa), guardian_name = COALESCE(?, guardian_name),
         guardian_phone = COALESCE(?, guardian_phone),
         guardian_relationship = COALESCE(?, guardian_relationship),
         bank_name = COALESCE(?, bank_name), bank_account = COALESCE(?, bank_account),
         bank_branch = COALESCE(?, bank_branch), mpesa_number = COALESCE(?, mpesa_number),
         bio = COALESCE(?, bio), disability_status = COALESCE(?, disability_status),
         disability_description = COALESCE(?, disability_description)
       WHERE user_id = ?`,
    [
        first_name ?? null, last_name ?? null, phone ?? null, date_of_birth ?? null,
        gender ?? null, nationality ?? null, institution ?? null, faculty ?? null,
        course ?? null, year_of_study ?? null, gpa ?? null, guardian_name ?? null,
        guardian_phone ?? null, guardian_relationship ?? null, bank_name ?? null,
        bank_account ?? null, bank_branch ?? null, mpesa_number ?? null, bio ?? null,
        disability_status ?? null, disability_description ?? null, req.user.id
      ]
    );

    audit(req, 'UPDATE_PROFILE', 'students');
    const updated = await get('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    return success(res, { data: updated }, 'Profile updated successfully.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { enrollment_status, first_name, last_name, phone,
            course, year_of_study, gpa } = req.body;

    const student = await get('SELECT id FROM students WHERE id = ?', [id]);
    if (!student) return error(res, 'Student not found.', 404);

    await run(
      `UPDATE students SET
         enrollment_status = COALESCE(?, enrollment_status),
         first_name    = COALESCE(?, first_name),
         last_name     = COALESCE(?, last_name),
         phone         = COALESCE(?, phone),
         course        = COALESCE(?, course),
         year_of_study = COALESCE(?, year_of_study),
         gpa           = COALESCE(?, gpa)
       WHERE id = ?`,
      [enrollment_status ?? null, first_name ?? null, last_name ?? null,
       phone ?? null, course ?? null, year_of_study ?? null, gpa ?? null, id]
    );

    audit(req, 'ADMIN_UPDATE_STUDENT', 'students', id);
    const updated = await get('SELECT * FROM students WHERE id = ?', [id]);
    return success(res, { data: updated }, 'Student updated.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await get('SELECT user_id FROM students WHERE id = ?', [id]);
    if (!student) return error(res, 'Student not found.', 404);
    await run('UPDATE users SET is_active = 0 WHERE id = ?', [student.user_id]);
    audit(req, 'DEACTIVATE_STUDENT', 'students', id);
    return success(res, {}, 'Student deactivated.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getAllStudents, getStudent, getMyProfile, updateMyProfile, updateStudent, deleteStudent };