const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// POST /api/auth/register (Student Account Registration)
const register = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const { email, password, full_name, usn, department, semester, section, phone } = req.body;

    if (!email || !password || !full_name || !usn || !department || !semester) {
      return res.status(400).json({
        success: false,
        message: 'Missing mandatory registration fields. All student details are required.'
      });
    }

    await connection.beginTransaction();

    // Check existing email
    const [existingUsers] = await connection.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existingUsers.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    // Check existing USN
    const [existingUsn] = await connection.query('SELECT id FROM students WHERE usn = ?', [usn.trim().toUpperCase()]);
    if (existingUsn.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Student USN is already registered.' });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user record
    const [userResult] = await connection.query(
      `INSERT INTO users (email, password_hash, role, full_name) VALUES (?, ?, 'student', ?)`,
      [email.trim().toLowerCase(), passwordHash, full_name.trim()]
    );
    const userId = userResult.insertId;

    // Insert student profile record
    const [studentResult] = await connection.query(
      `INSERT INTO students (user_id, usn, department, semester, section, phone) VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, usn.trim().toUpperCase(), department.trim(), parseInt(semester, 10), (section || 'A').toUpperCase(), phone || '']
    );

    await connection.commit();

    // Generate JWT Token
    const token = jwt.sign(
      { id: userId, email: email.trim().toLowerCase(), role: 'student' },
      process.env.JWT_SECRET || 'super_secret_campusevents_jwt_key_2026_bmsitm_dbms',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      token,
      user: {
        id: userId,
        email: email.trim().toLowerCase(),
        full_name: full_name.trim(),
        role: 'student',
        student_id: studentResult.insertId,
        usn: usn.trim().toUpperCase(),
        department: department.trim(),
        semester: parseInt(semester, 10),
        section: (section || 'A').toUpperCase(),
        phone: phone || ''
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const [users] = await pool.query(
      `SELECT u.id, u.email, u.password_hash, u.role, u.full_name, u.avatar_url, u.is_active,
              s.id AS student_id, s.usn, s.department, s.semester, s.section, s.phone
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id
       WHERE u.email = ?`,
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // If coordinator, fetch coordinated clubs
    let coordinatedClubs = [];
    if (user.role === 'coordinator') {
      const [coords] = await pool.query(
        `SELECT cc.club_id, c.club_name, c.club_code, cc.designation
         FROM club_coordinators cc
         JOIN clubs c ON cc.club_id = c.id
         WHERE cc.user_id = ?`,
        [user.id]
      );
      coordinatedClubs = coords;
    }

    // Sign Token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'super_secret_campusevents_jwt_key_2026_bmsitm_dbms',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Remove password hash from response
    delete user.password_hash;

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        ...user,
        coordinatedClubs
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getCurrentUser = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, semester, section } = req.body;
    const userId = req.user.id;

    if (full_name) {
      await pool.query('UPDATE users SET full_name = ? WHERE id = ?', [full_name.trim(), userId]);
    }

    if (req.user.role === 'student') {
      await pool.query(
        `UPDATE students 
         SET phone = COALESCE(?, phone), 
             semester = COALESCE(?, semester), 
             section = COALESCE(?, section) 
         WHERE user_id = ?`,
        [phone, semester, section, userId]
      );
    }

    const [updated] = await pool.query(
      `SELECT u.id, u.email, u.role, u.full_name, u.avatar_url,
              s.id AS student_id, s.usn, s.department, s.semester, s.section, s.phone
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id
       WHERE u.id = ?`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updated[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  updateProfile
};
