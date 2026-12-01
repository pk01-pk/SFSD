const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { run, get, all } = require('../config/database');
const { success, error } = require('../utils/response');
const { audit } = require('../utils/audit');

const generateToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const register = async (req, res) => {
  try {
    const { email, password, role, first_name, last_name, institution, organization_type } = req.body;

    const existing = await get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (existing) return error(res, 'Email already registered.', 409);

    // Donors can log in immediately. Students wait for administrator approval.
    const isDonor = role === 'donor';
    const hashed = await bcrypt.hash(password, 12);
    const result = await run(
      'INSERT INTO users (email, password, role, is_active) VALUES (?, ?, ?, ?)',
      [email.toLowerCase(), hashed, role, isDonor ? 1 : 0]
    );
    const userId = result.insertId;

    if (role === 'student') {
      const studentNumber = `STU-${Date.now()}`;
      await run(
        `INSERT INTO students (user_id, student_number, first_name, last_name, institution)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, studentNumber, first_name, last_name, institution || 'Not specified']
      );
    } else if (role === 'donor') {
          const allowedTypes = ['individual', 'corporate', 'ngo'];
      const donorType = allowedTypes.includes(organization_type) ? organization_type : 'individual';
      await run(
        'INSERT INTO donors (user_id, first_name, last_name, organization_type) VALUES (?, ?, ?, ?)',
        [userId, first_name, last_name, donorType]
      );

    }

    const admins = await all('SELECT id FROM users WHERE role = ?', ['admin']);
    const adminNote = isDonor
      ? `${first_name} ${last_name} registered as a donor.`
      : `${first_name} ${last_name} registered as a student and is waiting for approval.`;
    for (const admin of admins) {
      await run(
        `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
        [admin.id, 'New Registration', adminNote]
      );
    }

    audit(req, 'REGISTER', 'users', userId, { role, email });

    const message = isDonor
      ? 'Registration successful. Your donor account is ready, so you can log in now.'
      : 'Registration successful. Your account must be approved by an administrator, which can take at least 48 hours. You will be able to log in once it is approved.';
    return success(res, {}, message, 201);
  } catch (err) {
    console.error('[AUTH] register:', err);
    return error(res, err.message, 500);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) return error(res, 'Invalid email or password.', 401);
    if (!user.is_active) {
      return error(res, 'Your account is still awaiting administrator approval, which can take at least 48 hours. Please try again later.', 403);
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return error(res, 'Invalid email or password.', 401);

    let profile = null;
    if (user.role === 'student') {
      profile = await get('SELECT * FROM students WHERE user_id = ?', [user.id]);
    } else if (user.role === 'donor') {
      profile = await get('SELECT * FROM donors WHERE user_id = ?', [user.id]);
    }

    const token = generateToken(user);
    audit(req, 'LOGIN', 'users', user.id);

    return success(res, {
      data: { token, user: { id: user.id, email: user.email, role: user.role, profile } }
    }, 'Login successful.');
  } catch (err) {
    console.error('[AUTH] login:', err);
    return error(res, err.message, 500);
  }
};

const getMe = async (req, res) => {
  try {
    const user = await get(
      'SELECT id, email, role, is_active, created_at FROM users WHERE id = ?', [req.user.id]
    );
    let profile = null;
    if (req.user.role === 'student') {
      profile = await get('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    } else if (req.user.role === 'donor') {
      profile = await get('SELECT * FROM donors WHERE user_id = ?', [req.user.id]);
    }
    return success(res, { data: { ...user, profile } });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user  = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const match = await bcrypt.compare(current_password, user.password);
    if (!match) return error(res, 'Current password is incorrect.', 400);

    const hashed = await bcrypt.hash(new_password, 12);
    await run('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);

    audit(req, 'CHANGE_PASSWORD', 'users', req.user.id);
    return success(res, {}, 'Password changed successfully.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { register, login, getMe, changePassword };