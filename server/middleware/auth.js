const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Verify Bearer JWT Token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_campusevents_jwt_key_2026_bmsitm_dbms');

    // Retrieve user and specific role profile from MySQL
    const [users] = await pool.query(
      `SELECT u.id, u.email, u.role, u.full_name, u.avatar_url, u.is_active,
              s.id AS student_id, s.usn, s.department, s.semester, s.section, s.phone
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id
       WHERE u.id = ? AND u.is_active = TRUE`,
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or has been deactivated.'
      });
    }

    req.user = users[0];

    // If user is a coordinator, fetch their assigned club(s)
    if (req.user.role === 'coordinator') {
      const [coords] = await pool.query(
        `SELECT club_id, designation FROM club_coordinators WHERE user_id = ?`,
        [req.user.id]
      );
      req.user.coordinatedClubs = coords.map(c => c.club_id);
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session token has expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid or malformed authentication token.' });
  }
};

// Role-Based Access Control (RBAC)
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated user.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access requires one of [${allowedRoles.join(', ')}] roles. Your role is '${req.user.role}'.`
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
