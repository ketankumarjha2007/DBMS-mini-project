const pool = require('../config/db');

// GET /api/analytics/admin
const getAdminAnalytics = async (req, res, next) => {
  try {
    // 1. KPI Counts
    const [[kpiCounts]] = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM students) AS total_students,
        (SELECT COUNT(*) FROM clubs WHERE status = 'active') AS total_clubs,
        (SELECT COUNT(*) FROM events) AS total_events,
        (SELECT COUNT(*) FROM events WHERE approval_status = 'approved' AND event_date >= CURDATE()) AS upcoming_events,
        (SELECT COUNT(*) FROM events WHERE status = 'completed') AS completed_events,
        (SELECT COUNT(*) FROM events WHERE approval_status = 'pending') AS pending_approvals,
        (SELECT COUNT(*) FROM registrations WHERE status = 'confirmed') AS total_registrations,
        (SELECT COUNT(*) FROM attendance WHERE status = 'PRESENT') AS total_attendees,
        (SELECT COUNT(*) FROM certificates) AS total_certificates_issued
    `);

    // 2. Monthly Registration Trend
    const [monthlyTrend] = await pool.query(`
      SELECT 
        DATE_FORMAT(registered_at, '%b %Y') AS month_label,
        DATE_FORMAT(registered_at, '%Y-%m') AS month_sort,
        COUNT(*) AS total_registrations
      FROM registrations
      GROUP BY month_label, month_sort
      ORDER BY month_sort ASC
      LIMIT 12
    `);

    // 3. Club-wise Performance
    const [clubBreakdown] = await pool.query(`
      SELECT 
        c.club_code,
        c.club_name,
        COUNT(DISTINCT e.id) AS events_count,
        COUNT(DISTINCT r.id) AS registrations_count,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS attendees_count,
        COUNT(DISTINCT cert.id) AS certificates_count
      FROM clubs c
      LEFT JOIN events e ON c.id = e.club_id
      LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
      LEFT JOIN attendance a ON r.id = a.registration_id
      LEFT JOIN certificates cert ON r.id = cert.registration_id
      GROUP BY c.id, c.club_code, c.club_name
      ORDER BY registrations_count DESC
    `);

    // 4. Category Distribution
    const [categoryBreakdown] = await pool.query(`
      SELECT 
        cat.category_name,
        COUNT(e.id) AS event_count
      FROM event_categories cat
      LEFT JOIN events e ON cat.id = e.category_id
      GROUP BY cat.id, cat.category_name
      ORDER BY event_count DESC
    `);

    // 5. Recent System Registrations
    const [recentRegistrations] = await pool.query(`
      SELECT 
        r.id, r.registered_at, u.full_name AS student_name, s.usn, e.title AS event_title, c.club_name
      FROM registrations r
      JOIN students s ON r.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN events e ON r.event_id = e.id
      JOIN clubs c ON e.club_id = c.id
      ORDER BY r.registered_at DESC
      LIMIT 6
    `);

    return res.status(200).json({
      success: true,
      kpi: kpiCounts,
      monthlyTrend,
      clubBreakdown,
      categoryBreakdown,
      recentRegistrations
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/coordinator
const getCoordinatorAnalytics = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;

    // Fetch coordinated club ids
    const [clubs] = await pool.query(
      `SELECT cc.club_id, c.club_name, c.club_code
       FROM club_coordinators cc
       JOIN clubs c ON cc.club_id = c.id
       WHERE cc.user_id = ?`,
      [coordinatorId]
    );

    if (clubs.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No clubs assigned to this coordinator.',
        kpi: { total_events: 0, total_registrations: 0, total_present: 0, total_certificates: 0 },
        eventsBreakdown: []
      });
    }

    const clubIds = clubs.map(c => c.club_id);

    // KPI Counts for coordinator's clubs
    const [[kpi]] = await pool.query(
      `SELECT 
        COUNT(DISTINCT e.id) AS total_events,
        COUNT(DISTINCT CASE WHEN e.approval_status = 'pending' THEN e.id END) AS pending_approvals,
        COUNT(DISTINCT CASE WHEN e.event_date >= CURDATE() THEN e.id END) AS upcoming_events,
        COUNT(DISTINCT r.id) AS total_registrations,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_present,
        COUNT(DISTINCT cert.id) AS total_certificates
       FROM events e
       LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
       LEFT JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE e.club_id IN (?)`,
      [clubIds]
    );

    // Event-wise Attendance & Capacity Ratio
    const [eventsBreakdown] = await pool.query(
      `SELECT 
        e.id, e.title, e.event_date, e.status, e.max_capacity,
        COUNT(DISTINCT r.id) AS registered,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS present,
        (e.max_capacity - COUNT(DISTINCT r.id)) AS seats_remaining,
        CASE 
          WHEN COUNT(DISTINCT r.id) > 0 
          THEN ROUND((COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) * 100.0) / COUNT(DISTINCT r.id), 1)
          ELSE 0.0
        END AS attendance_rate
       FROM events e
       LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
       LEFT JOIN attendance a ON r.id = a.registration_id
       WHERE e.club_id IN (?)
       GROUP BY e.id
       ORDER BY e.event_date DESC`,
      [clubIds]
    );

    return res.status(200).json({
      success: true,
      clubs,
      kpi,
      eventsBreakdown
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/student
const getStudentAnalytics = async (req, res, next) => {
  try {
    const studentId = req.user.student_id;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }

    // Student KPI Summary
    const [[kpi]] = await pool.query(
      `SELECT 
        COUNT(DISTINCT r.id) AS total_registered,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_attended,
        COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN a.id END) AS total_absent,
        COUNT(DISTINCT cert.id) AS certificates_earned,
        CASE 
          WHEN COUNT(DISTINCT r.id) > 0 
          THEN ROUND((COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) * 100.0) / COUNT(DISTINCT r.id), 1)
          ELSE 0.0
        END AS attendance_rate
       FROM registrations r
       LEFT JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE r.student_id = ? AND r.status = 'confirmed'`,
      [studentId]
    );

    // Upcoming registered events
    const [upcoming] = await pool.query(
      `SELECT 
        r.id AS registration_id, r.registration_token, r.qr_code_url,
        e.id AS event_id, e.title, e.event_date, e.start_time, e.end_time,
        v.venue_name, v.building, c.club_name
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN venues v ON e.venue_id = v.id
       JOIN clubs c ON e.club_id = c.id
       WHERE r.student_id = ? AND e.event_date >= CURDATE() AND r.status = 'confirmed'
       ORDER BY e.event_date ASC`,
      [studentId]
    );

    return res.status(200).json({
      success: true,
      kpi,
      upcoming
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminAnalytics,
  getCoordinatorAnalytics,
  getStudentAnalytics
};
