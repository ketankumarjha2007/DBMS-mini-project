const crypto = require('crypto');
const pool = require('../config/db');
const { generateQRCode } = require('../services/qrService');

// POST /api/registrations (Student registers for event)
const registerForEvent = async (req, res, next) => {
  try {
    const { event_id } = req.body;
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(403).json({
        success: false,
        message: 'Only registered students can enroll in campus events.'
      });
    }

    if (!event_id) {
      return res.status(400).json({ success: false, message: 'Event ID is required.' });
    }

    // Reject paid events on the free-registration route
    const [eventRows] = await pool.query(
      'SELECT id, registration_fee FROM events WHERE id = ?',
      [event_id]
    );
    if (eventRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Requested event does not exist.' });
    }
    if (parseFloat(eventRows[0].registration_fee) > 0) {
      return res.status(402).json({
        success: false,
        code: 'ERR_PAYMENT_REQUIRED',
        message: 'This is a paid event. Please complete the Razorpay payment to register.'
      });
    }

    // Generate unique cryptographic token for QR pass
    const rawToken = `PASS-${event_id}-${studentId}-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;
    
    // Generate QR code data URL
    const qrDataUrl = await generateQRCode(rawToken);

    // Call stored procedure with transaction handling and row locking
    const [results] = await pool.query(
      `CALL sp_register_student_for_event(?, ?, ?, ?, @p_registration_id, @p_status_code, @p_message);
       SELECT @p_registration_id AS registration_id, @p_status_code AS status_code, @p_message AS message;`,
      [event_id, studentId, rawToken, qrDataUrl]
    );

    // Results in mysql2 multi-statements
    const outParams = Array.isArray(results) && results.length > 1 ? results[1][0] : null;

    if (!outParams || outParams.status_code !== 'SUCCESS') {
      const errCode = outParams ? outParams.status_code : 'ERR_UNKNOWN';
      const errMsg = outParams ? outParams.message : 'Registration failed.';

      let httpStatus = 400;
      if (errCode === 'ERR_DUPLICATE_REGISTRATION') httpStatus = 409;
      if (errCode === 'ERR_CAPACITY_FULL') httpStatus = 422;
      if (errCode === 'ERR_DEADLINE_EXCEEDED' || errCode === 'ERR_EVENT_CANCELLED') httpStatus = 410;
      if (errCode === 'ERR_EVENT_NOT_APPROVED') httpStatus = 403;

      return res.status(httpStatus).json({
        success: false,
        code: errCode,
        message: errMsg
      });
    }

    // Fetch confirmed registration details
    const [regDetails] = await pool.query(
      `SELECT r.id, r.registration_token, r.qr_code_url, r.status, r.registered_at,
              e.title AS event_title, e.event_date, e.start_time, e.end_time,
              v.venue_name, v.building, c.club_name
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN venues v ON e.venue_id = v.id
       JOIN clubs c ON e.club_id = c.id
       WHERE r.id = ?`,
      [outParams.registration_id]
    );

    return res.status(201).json({
      success: true,
      message: outParams.message,
      registration: regDetails[0]
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/registrations/my (Student's registration ledger)
const getMyRegistrations = async (req, res, next) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }

    const [registrations] = await pool.query(
      `SELECT 
        r.id AS registration_id,
        r.registration_token,
        r.qr_code_url,
        r.status AS registration_status,
        r.registered_at,
        e.id AS event_id,
        e.title AS event_title,
        e.description AS event_description,
        e.event_date,
        e.start_time,
        e.end_time,
        e.status AS event_status,
        c.club_name,
        c.club_code,
        v.venue_name,
        v.building,
        IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
        a.marked_at AS attendance_time,
        cert.id AS certificate_id,
        cert.certificate_number,
        cert.pdf_file_path
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      JOIN clubs c ON e.club_id = c.id
      JOIN venues v ON e.venue_id = v.id
      LEFT JOIN attendance a ON r.id = a.registration_id
      LEFT JOIN certificates cert ON r.id = cert.registration_id
      WHERE r.student_id = ?
      ORDER BY e.event_date DESC, r.registered_at DESC`,
      [studentId]
    );

    // Ensure every registration has a valid high-resolution QR pass data URL
    for (let r of registrations) {
      if (!r.qr_code_url || !r.qr_code_url.startsWith('data:image')) {
        try {
          r.qr_code_url = await generateQRCode(r.registration_token);
        } catch (qrErr) {
          console.error('Failed to generate QR for token:', r.registration_token, qrErr);
        }
      }
    }

    return res.status(200).json({
      success: true,
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/registrations/event/:eventId (Coordinator / Admin Roster)
const getEventRegistrations = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    // Check ownership if coordinator
    if (req.user.role === 'coordinator') {
      const [event] = await pool.query('SELECT club_id FROM events WHERE id = ?', [eventId]);
      if (event.length === 0) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const [coord] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [event[0].club_id, req.user.id]
      );
      if (coord.length === 0) {
        return res.status(403).json({ success: false, message: 'Unauthorized access to this event roster.' });
      }
    }

    const [roster] = await pool.query(
      `SELECT 
        r.id AS registration_id,
        r.registration_token,
        r.status AS registration_status,
        r.registered_at,
        s.id AS student_id,
        s.usn,
        s.department,
        s.semester,
        s.section,
        s.phone,
        u.full_name AS student_name,
        u.email AS student_email,
        IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
        a.verification_method,
        a.marked_at AS attendance_time,
        cert.id AS certificate_id,
        cert.certificate_number
      FROM registrations r
      JOIN students s ON r.student_id = s.id
      JOIN users u ON s.user_id = u.id
      LEFT JOIN attendance a ON r.id = a.registration_id
      LEFT JOIN certificates cert ON r.id = cert.registration_id
      WHERE r.event_id = ?
      ORDER BY u.full_name ASC`,
      [eventId]
    );

    return res.status(200).json({
      success: true,
      count: roster.length,
      roster
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/registrations/:id (Student cancels registration)
const cancelRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentId = req.user.student_id;

    const [reg] = await pool.query(
      `SELECT 
        r.id, r.event_id, r.status AS registration_status, 
        e.event_date, e.title,
        IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
        cert.id AS certificate_id
       FROM registrations r 
       JOIN events e ON r.event_id = e.id 
       LEFT JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE r.id = ? AND r.student_id = ?`,
      [id, studentId]
    );

    if (reg.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration not found or unauthorized.' });
    }

    // STRICT INVARIANT: If student already attended (marked PRESENT) or certificate exists, cancellation is strictly forbidden!
    if (reg[0].attendance_status === 'PRESENT' || reg[0].certificate_id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel registration: You have already attended this event and your attendance is recorded.'
      });
    }

    // Check if event date has already passed or is today
    const eventDate = new Date(reg[0].event_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    if (eventDate <= today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel registration on or after the event date.'
      });
    }

    await pool.query(
      `UPDATE registrations SET status = 'cancelled', cancelled_at = NOW() WHERE id = ?`,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: `Registration for "${reg[0].title}" has been successfully cancelled.`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  cancelRegistration
};
