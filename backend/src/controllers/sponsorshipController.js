const { run, get, all } = require('../config/database');
const { success, error, paginate } = require('../utils/response');
const { audit } = require('../utils/audit');
const { getDonorBalance } = require('../utils/donorBalance');

const getSponsorships = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, donor_id, student_id } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';

    if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student) return error(res, 'Student profile not found.', 404);
      where += ' AND sp.student_id = ?'; params.push(student.id);
    } else if (req.user.role === 'donor') {
      const donor = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
      if (!donor) return error(res, 'Donor profile not found.', 404);
      where += ' AND sp.donor_id = ?'; params.push(donor.id);
    } else {
      if (donor_id)   { where += ' AND sp.donor_id = ?';   params.push(donor_id); }
      if (student_id) { where += ' AND sp.student_id = ?'; params.push(student_id); }
    }
    if (status) { where += ' AND sp.status = ?'; params.push(status); }

    const safeLimit  = parseInt(limit) || 20;
    const safeOffset = parseInt(offset) || 0;

    const countRow = await get(`SELECT COUNT(*) AS total FROM sponsorships sp ${where}`, params);
    const sponsorships = await all(
      `SELECT sp.*, CONCAT(d.first_name,' ',d.last_name) AS donor_name,
              d.organization, d.is_anonymous AS donor_anonymous,
              CONCAT(s.first_name,' ',s.last_name) AS student_name,
              s.institution, s.course, fc.name AS fee_category_name
       FROM sponsorships sp
       JOIN donors d ON sp.donor_id = d.id
       JOIN students s ON sp.student_id = s.id
       LEFT JOIN fee_categories fc ON sp.fee_category_id = fc.id
       ${where} ORDER BY sp.created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );

    if (req.user.role !== 'admin') {
      sponsorships.forEach(sp => { if (sp.donor_anonymous) sp.donor_name = 'Anonymous Donor'; });
    }
    return paginate(res, sponsorships, countRow.total, page, limit);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

// ── Suggested matches: pair each unfunded student with a donor who has enough available funds ──
const getSuggestedMatches = async (req, res) => {
  try {
    // Students with an approved application who don't already have an active sponsorship.
    // (No DISTINCT here -- MySQL rejects DISTINCT combined with ORDER BY on a column
    // that isn't in the SELECT list. Instead we de-duplicate per student below, keeping
    // each student's earliest approved application since the rows are ordered by submitted_at.)
    const rawRows = await all(
      `SELECT s.id, s.first_name, s.last_name, s.institution, s.course,
              a.id AS application_id, a.amount_approved, a.academic_year, a.semester, a.submitted_at
       FROM students s
       JOIN applications a ON a.student_id = s.id AND a.status = 'approved'
       WHERE a.amount_approved > 0
         AND NOT EXISTS (
           SELECT 1 FROM sponsorships sp
           WHERE sp.student_id = s.id AND sp.status = 'active'
         )
       ORDER BY a.submitted_at ASC`
    );

    const seenStudentIds = new Set();
    const students = rawRows.filter(row => {
      if (seenStudentIds.has(row.id)) return false;
      seenStudentIds.add(row.id);
      return true;
    });

    // Active donors, each with the confirmed money they still have available
    const donorRows = await all(
      `SELECT d.id, d.first_name, d.last_name, d.organization, d.is_anonymous
       FROM donors d
       JOIN users u ON d.user_id = u.id
       WHERE u.is_active = 1`
    );
    const donors = [];
    for (const d of donorRows) {
      const bal = await getDonorBalance(d.id);
      if (bal.available > 0) donors.push({ ...d, remaining: bal.available });
    }

    if (donors.length === 0) {
      return success(res, { data: [], unfunded: students.length },
        'No donors have available confirmed funds.');
    }

    // Give each student a donor whose remaining balance covers the full amount
    const matches = [];
    let unfunded = 0;
    for (const s of students) {
      const need = Number(s.amount_approved);
      const donor = donors
        .filter(d => d.remaining >= need)
        .sort((a, b) => b.remaining - a.remaining)[0];
      if (!donor) { unfunded += 1; continue; }

      matches.push({
        student_id:      s.id,
        student_name:    `${s.first_name} ${s.last_name}`,
        institution:     s.institution,
        course:          s.course,
        application_id:  s.application_id,
        amount:          s.amount_approved,
        academic_year:   s.academic_year,
        semester:        s.semester,
        donor_id:        donor.id,
        donor_name:      donor.is_anonymous ? 'Anonymous Donor' : `${donor.first_name} ${donor.last_name}`,
        donor_org:       donor.organization,
        donor_available: donor.remaining,
      });
      donor.remaining -= need;
    }

    return success(res, { data: matches, unfunded },
      `${matches.length} suggested match(es) found.`);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const getSponsorship = async (req, res) => {
  try {
    const { id } = req.params;
    const sp = await get(
      `SELECT sp.*, CONCAT(d.first_name,' ',d.last_name) AS donor_name,
              d.organization, d.is_anonymous,
              CONCAT(s.first_name,' ',s.last_name) AS student_name, s.institution
       FROM sponsorships sp
       JOIN donors d ON sp.donor_id = d.id
       JOIN students s ON sp.student_id = s.id
       WHERE sp.id = ?`, [id]
    );
    if (!sp) return error(res, 'Sponsorship not found.', 404);

    if (req.user.role === 'student') {
      const student = await get('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      if (!student || student.id !== sp.student_id) return error(res, 'Access denied.', 403);
    } else if (req.user.role === 'donor') {
      const donor = await get('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
      if (!donor || donor.id !== sp.donor_id) return error(res, 'Access denied.', 403);
    }
    return success(res, { data: sp });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const createSponsorship = async (req, res) => {
  try {
    const { donor_id, student_id, application_id, amount, fee_category_id,
            academic_year, semester, start_date, end_date, is_recurring, notes } = req.body;

    const donor   = await get('SELECT id FROM donors WHERE id = ?',   [donor_id]);
    if (!donor)   return error(res, 'Donor not found.', 404);
    const student = await get('SELECT id FROM students WHERE id = ?', [student_id]);
    if (!student) return error(res, 'Student not found.', 404);

    // A donor cannot be matched for more than their available confirmed balance
    const bal = await getDonorBalance(donor_id);
    if (Number(amount) > bal.available) {
      return error(res,
        `This donor only has KES ${bal.available} available. Confirm more donations first.`, 400);
    }

    const result = await run(
      `INSERT INTO sponsorships
         (donor_id, student_id, application_id, amount, fee_category_id,
          academic_year, semester, start_date, end_date, is_recurring, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [donor_id, student_id, application_id || null, amount, fee_category_id || null,
       academic_year, semester || null, start_date || null, end_date || null,
       is_recurring ? 1 : 0, notes || null, req.user.id]
    );

    if (application_id) {
      await run(
        `UPDATE applications SET status = 'approved', amount_approved = ?,
           reviewed_by = ?, reviewed_at = NOW() WHERE id = ?`,
        [amount, req.user.id, application_id]
      );
    }

    const sUser = await get('SELECT user_id FROM students WHERE id = ?', [student_id]);
    await run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
      [sUser.user_id, 'Sponsorship Matched!',
       `You have been matched with a sponsorship of KES ${amount} for ${academic_year}.`]
    );

    const dUser = await get('SELECT user_id FROM donors WHERE id = ?', [donor_id]);
    await run(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
      [dUser.user_id, 'Sponsorship Created',
       `Your sponsorship of KES ${amount} has been set up for a student.`]
    );

    audit(req, 'CREATE_SPONSORSHIP', 'sponsorships', result.insertId);
    const newSp = await get('SELECT * FROM sponsorships WHERE id = ?', [result.insertId]);
    return success(res, { data: newSp }, 'Sponsorship created successfully.', 201);
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const updateSponsorship = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, amount, notes, end_date } = req.body;
    const sp = await get('SELECT id FROM sponsorships WHERE id = ?', [id]);
    if (!sp) return error(res, 'Sponsorship not found.', 404);

    await run(
      `UPDATE sponsorships SET
         status = COALESCE(?, status), amount = COALESCE(?, amount),
         notes = COALESCE(?, notes), end_date = COALESCE(?, end_date)
       WHERE id = ?`,
      [status ?? null, amount ?? null, notes ?? null, end_date ?? null, id]
    );
    audit(req, 'UPDATE_SPONSORSHIP', 'sponsorships', id);
    const updated = await get('SELECT * FROM sponsorships WHERE id = ?', [id]);
    return success(res, { data: updated }, 'Sponsorship updated.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = {
  getSponsorships, getSponsorship, createSponsorship, updateSponsorship, getSuggestedMatches,
};