const pool = require('../config/db');

// GET /api/students (Admin & Coordinators)
const getAllStudents = async (req, res, next) => {
  try {
    const { department, semester, search } = req.query;

    let query = `
      SELECT 
        s.id, s.usn, s.department, s.semester, s.section, s.phone, s.created_at,
        u.id AS user_id, u.full_name, u.email, u.is_active,
        COUNT(DISTINCT r.id) AS total_registrations,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_attended,
        COUNT(DISTINCT cert.id) AS total_certificates
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN registrations r ON s.id = r.student_id AND r.status = 'confirmed'
      LEFT JOIN attendance a ON r.id = a.registration_id
      LEFT JOIN certificates cert ON r.id = cert.registration_id
      WHERE 1=1
    `;

    const params = [];

    if (department) {
      query += ` AND s.department = ?`;
      params.push(department);
    }

    if (semester) {
      query += ` AND s.semester = ?`;
      params.push(semester);
    }

    if (search) {
      query += ` AND (s.usn LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    query += `
      GROUP BY s.id, u.id
      ORDER BY s.department, s.usn
    `;

    const [students] = await pool.query(query, params);

    return res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [students] = await pool.query(
      `SELECT s.*, u.full_name, u.email, u.is_active, u.created_at AS user_created_at
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
      [id]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const [history] = await pool.query(
      `SELECT 
        r.id AS registration_id, r.registered_at,
        e.id AS event_id, e.title, e.event_date,
        c.club_name,
        IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
        a.verification_method,
        cert.id AS certificate_id,
        cert.certificate_number
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN clubs c ON e.club_id = c.id
       LEFT JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE r.student_id = ?
       ORDER BY e.event_date DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      student: {
        ...students[0],
        history
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllStudents,
  getStudentById
};
