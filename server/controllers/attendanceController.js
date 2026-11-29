const pool = require('../config/db');
const { generateCertificateInternal } = require('../services/certificateIssuer');

// POST /api/attendance/scan (QR Code Scan Verification)
const scanQRCode = async (req, res, next) => {
  try {
    const { event_id, token } = req.body;
    const coordinatorId = req.user.id;

    if (!event_id || !token) {
      return res.status(400).json({
        success: false,
        message: 'Event ID and QR token are required for attendance scanning.'
      });
    }

    // Authorization check for coordinator
    if (req.user.role === 'coordinator') {
      const [event] = await pool.query('SELECT club_id FROM events WHERE id = ?', [event_id]);
      if (event.length === 0) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const [coord] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [event[0].club_id, coordinatorId]
      );
      if (coord.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You are not authorized to take attendance for this event.'
        });
      }
    }

    // Call stored procedure sp_mark_event_attendance
    const [results] = await pool.query(
      `CALL sp_mark_event_attendance(?, ?, ?, 'QR_SCAN', @p_status_code, @p_student_name, @p_student_usn, @p_message);
       SELECT @p_status_code AS status_code, @p_student_name AS student_name, @p_student_usn AS student_usn, @p_message AS message;`,
      [event_id, token.trim(), coordinatorId]
    );

    const outParams = Array.isArray(results) && results.length > 1 ? results[1][0] : null;

    if (!outParams || outParams.status_code !== 'SUCCESS') {
      const errCode = outParams ? outParams.status_code : 'ERR_SCAN_FAILED';
      const errMsg = outParams ? outParams.message : 'QR check-in failed.';

      let status = 400;
      if (errCode === 'ERR_ALREADY_CHECKED_IN') status = 409;
      if (errCode === 'ERR_INVALID_PASS') status = 404;

      return res.status(status).json({
        success: false,
        code: errCode,
        message: errMsg
      });
    }

    // AUTOMATIC CERTIFICATE ISSUANCE:
    // When attendance is marked PRESENT via QR scan, automatically generate the certificate!
    let certData = null;
    try {
      const [regs] = await pool.query(
        'SELECT id FROM registrations WHERE event_id = ? AND registration_token = ?',
        [event_id, token.trim()]
      );
      if (regs.length > 0) {
        certData = await generateCertificateInternal(regs[0].id);
      }
    } catch (certErr) {
      console.error('Auto certificate generation error on scan:', certErr);
    }

    return res.status(200).json({
      success: true,
      message: outParams.message,
      studentName: outParams.student_name,
      studentUsn: outParams.student_usn,
      checkInTime: new Date().toISOString(),
      certificateGenerated: Boolean(certData)
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/attendance/manual (Manual Attendance Fallback)
const markManualAttendance = async (req, res, next) => {
  try {
    const { registration_id, status, remarks } = req.body;
    const markerId = req.user.id;

    if (!registration_id || !status) {
      return res.status(400).json({
        success: false,
        message: 'Registration ID and attendance status (PRESENT / ABSENT) are required.'
      });
    }

    if (!['PRESENT', 'ABSENT', 'NOT_MARKED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid attendance status value.' });
    }

    // Fetch registration details including event_date
    const [reg] = await pool.query(
      `SELECT r.id, r.event_id, r.student_id, e.club_id, e.event_date, e.title, u.full_name, s.usn,
              CURDATE() AS today,
              DATEDIFF(e.event_date, CURDATE()) AS day_diff
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN students s ON r.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE r.id = ?`,
      [registration_id]
    );

    if (reg.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }

    // STRICT INVARIANT: Attendance can ONLY be marked on the date of the event
    const eventDateFormatted = new Date(reg[0].event_date).toLocaleDateString('en-GB');
    if (reg[0].day_diff > 0) {
      return res.status(400).json({
        success: false,
        message: `Attendance cannot be marked before the event date (${eventDateFormatted}). Early check-in is not permitted.`
      });
    }

    if (reg[0].day_diff < 0) {
      return res.status(400).json({
        success: false,
        message: `Attendance window closed: Attendance cannot be marked after the event date (${eventDateFormatted}) has passed.`
      });
    }

    // Check coordinator permission
    if (req.user.role === 'coordinator') {
      const [coord] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [reg[0].club_id, markerId]
      );
      if (coord.length === 0) {
        return res.status(403).json({ success: false, message: 'Unauthorized to mark attendance for this event.' });
      }
    }

    // Upsert into attendance table
    const [existing] = await pool.query('SELECT id FROM attendance WHERE registration_id = ?', [registration_id]);

    if (existing.length > 0) {
      await pool.query(
        `UPDATE attendance 
         SET status = ?, verification_method = 'MANUAL', marked_at = NOW(), marked_by = ?, remarks = ?
         WHERE registration_id = ?`,
        [status, markerId, remarks || 'Manual verification by coordinator', registration_id]
      );
    } else {
      await pool.query(
        `INSERT INTO attendance (registration_id, event_id, student_id, status, verification_method, marked_at, marked_by, remarks)
         VALUES (?, ?, ?, ?, 'MANUAL', NOW(), ?, ?)`,
        [registration_id, reg[0].event_id, reg[0].student_id, status, markerId, remarks || 'Manual check-in']
      );
    }

    // AUTOMATIC CERTIFICATE ISSUANCE:
    // If marked PRESENT, automatically generate participation certificate
    if (status === 'PRESENT') {
      try {
        await generateCertificateInternal(registration_id);
      } catch (certErr) {
        console.error('Auto certificate generation error on manual mark:', certErr);
      }
    }

    return res.status(200).json({
      success: true,
      message: `Attendance updated to ${status} for ${reg[0].full_name} (${reg[0].usn}).`
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/attendance/event/:eventId (Coordinator / Admin view)
const getEventAttendance = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const [summary] = await pool.query(
      `SELECT 
        COUNT(DISTINCT r.id) AS total_registered,
        COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_present,
        COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN a.id END) AS total_absent,
        COUNT(DISTINCT CASE WHEN a.status = 'NOT_MARKED' OR a.status IS NULL THEN r.id END) AS total_unmarked
       FROM registrations r
       LEFT JOIN attendance a ON r.id = a.registration_id
       WHERE r.event_id = ? AND r.status = 'confirmed'`,
      [eventId]
    );

    const [attendees] = await pool.query(
      `SELECT 
        r.id AS registration_id,
        s.id AS student_id,
        s.usn,
        u.full_name AS student_name,
        s.department,
        s.semester,
        IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
        a.verification_method,
        a.marked_at,
        marker.full_name AS marked_by_name,
        cert.id AS certificate_id,
        cert.certificate_number
       FROM registrations r
       JOIN students s ON r.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN users marker ON a.marked_by = marker.id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE r.event_id = ? AND r.status = 'confirmed'
       ORDER BY u.full_name ASC`,
      [eventId]
    );

    return res.status(200).json({
      success: true,
      summary: summary[0],
      attendees
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/attendance/my (Student's verified attendance records)
const getMyAttendance = async (req, res, next) => {
  try {
    const studentId = req.user.student_id;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }

    const [attendanceRecords] = await pool.query(
      `SELECT 
        a.id AS attendance_id,
        a.status AS attendance_status,
        a.verification_method,
        a.marked_at,
        e.id AS event_id,
        e.title AS event_title,
        e.event_date,
        c.club_name,
        v.venue_name,
        cert.id AS certificate_id,
        cert.certificate_number
       FROM attendance a
       JOIN events e ON a.event_id = e.id
       JOIN clubs c ON e.club_id = c.id
       JOIN venues v ON e.venue_id = v.id
       LEFT JOIN certificates cert ON a.registration_id = cert.registration_id
       WHERE a.student_id = ?
       ORDER BY a.marked_at DESC`,
      [studentId]
    );

    return res.status(200).json({
      success: true,
      count: attendanceRecords.length,
      attendance: attendanceRecords
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  scanQRCode,
  markManualAttendance,
  getEventAttendance,
  getMyAttendance
};
