const pool = require('../config/db');

// GET /api/events
const getAllEvents = async (req, res, next) => {
  try {
    const { category, club, search, status, approval_status, upcoming, my_club } = req.query;

    let query = `
      SELECT 
        e.id, e.title, e.description, e.event_date, e.start_time, e.end_time,
        e.registration_deadline, e.max_capacity, e.registration_fee, e.banner_url,
        e.approval_status, e.rejection_reason, e.status, e.created_by, e.created_at,
        c.id AS club_id, c.club_name, c.club_code,
        ec.id AS category_id, ec.category_name, ec.icon AS category_icon,
        v.id AS venue_id, v.venue_name, v.building, v.capacity AS venue_capacity,
        COUNT(DISTINCT CASE WHEN r.status = 'confirmed' THEN r.id END) AS registered_count,
        (e.max_capacity - COUNT(DISTINCT CASE WHEN r.status = 'confirmed' THEN r.id END)) AS remaining_seats,
        u.full_name AS creator_name
      FROM events e
      JOIN clubs c ON e.club_id = c.id
      JOIN event_categories ec ON e.category_id = ec.id
      JOIN venues v ON e.venue_id = v.id
      JOIN users u ON e.created_by = u.id
      LEFT JOIN registrations r ON e.id = r.event_id
      WHERE 1=1
    `;

    const params = [];

    // Filter by approval status
    if (approval_status) {
      query += ` AND e.approval_status = ?`;
      params.push(approval_status);
    } else if (!req.user || req.user.role === 'student') {
      // Students and public only see approved events
      query += ` AND e.approval_status = 'approved'`;
    }

    // Filter by status
    if (status) {
      query += ` AND e.status = ?`;
      params.push(status);
    }

    // Filter by category
    if (category) {
      query += ` AND (ec.id = ? OR ec.category_name = ?)`;
      params.push(category, category);
    }

    // Filter by club
    if (club) {
      query += ` AND (c.id = ? OR c.club_code = ?)`;
      params.push(club, club);
    }

    // Coordinator filtering their own club
    if (my_club && req.user && req.user.role === 'coordinator') {
      query += ` AND e.club_id IN (SELECT club_id FROM club_coordinators WHERE user_id = ?)`;
      params.push(req.user.id);
    }

    // Upcoming filter
    if (upcoming === 'true') {
      query += ` AND e.event_date >= CURDATE()`;
    }

    // Text search
    if (search) {
      query += ` AND (e.title LIKE ? OR e.description LIKE ? OR c.club_name LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    query += `
      GROUP BY e.id, c.id, ec.id, v.id, u.id
      ORDER BY e.event_date ASC, e.start_time ASC
    `;

    if (req.query.limit && !isNaN(parseInt(req.query.limit, 10))) {
      query += ` LIMIT ${parseInt(req.query.limit, 10)}`;
    }

    const [events] = await pool.query(query, params);

    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id
const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [events] = await pool.query(
      `SELECT 
        e.id, e.title, e.description, e.event_date, e.start_time, e.end_time,
        e.registration_deadline, e.max_capacity, e.registration_fee, e.banner_url,
        e.approval_status, e.rejection_reason, e.status, e.created_by, e.created_at, e.updated_at,
        c.id AS club_id, c.club_name, c.club_code, c.description AS club_description,
        ec.id AS category_id, ec.category_name, ec.icon AS category_icon,
        v.id AS venue_id, v.venue_name, v.building, v.floor_level, v.capacity AS venue_capacity, v.facilities,
        COUNT(DISTINCT CASE WHEN r.status = 'confirmed' THEN r.id END) AS registered_count,
        (e.max_capacity - COUNT(DISTINCT CASE WHEN r.status = 'confirmed' THEN r.id END)) AS remaining_seats,
        u.full_name AS creator_name, u.email AS creator_email
      FROM events e
      JOIN clubs c ON e.club_id = c.id
      JOIN event_categories ec ON e.category_id = ec.id
      JOIN venues v ON e.venue_id = v.id
      JOIN users u ON e.created_by = u.id
      LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.id = ?
      GROUP BY e.id, c.id, ec.id, v.id, u.id`,
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const event = events[0];

    // If student is logged in, check if student is already registered
    let isUserRegistered = false;
    let userRegistration = null;

    if (req.user && req.user.student_id) {
      const [userReg] = await pool.query(
        `SELECT id, registration_token, qr_code_url, status, registered_at 
         FROM registrations 
         WHERE event_id = ? AND student_id = ? AND status = 'confirmed'`,
        [id, req.user.student_id]
      );
      if (userReg.length > 0) {
        isUserRegistered = true;
        userRegistration = userReg[0];
      }
    }

    return res.status(200).json({
      success: true,
      event: {
        ...event,
        isUserRegistered,
        userRegistration
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/events (Create Event)
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      club_id,
      category_id,
      venue_id,
      event_date,
      start_time,
      end_time,
      registration_deadline,
      max_capacity,
      registration_fee,
      banner_url
    } = req.body;

    // Authorization: If coordinator, verify they belong to this club
    if (req.user.role === 'coordinator') {
      const [mapping] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [club_id, req.user.id]
      );
      if (mapping.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to create events for this club.'
        });
      }
    }

    // Default status: Admin creates approved immediately, Coordinator creates pending approval
    const initialApproval = req.user.role === 'admin' ? 'approved' : 'pending';
    const initialStatus = req.user.role === 'admin' ? 'registration_open' : 'draft';

    const [result] = await pool.query(
      `INSERT INTO events (
        title, description, club_id, category_id, venue_id,
        event_date, start_time, end_time, registration_deadline,
        max_capacity, registration_fee, banner_url,
        approval_status, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description,
        club_id,
        category_id,
        venue_id,
        event_date,
        start_time,
        end_time,
        registration_deadline,
        max_capacity,
        registration_fee || 0.00,
        banner_url || null,
        initialApproval,
        initialStatus,
        req.user.id
      ]
    );

    return res.status(201).json({
      success: true,
      message: req.user.role === 'admin' 
        ? 'Event created and published successfully.' 
        : 'Event submitted for administrative approval.',
      eventId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/:id
const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      club_id,
      category_id,
      venue_id,
      event_date,
      start_time,
      end_time,
      registration_deadline,
      max_capacity,
      registration_fee,
      status
    } = req.body;

    // Check ownership if coordinator
    if (req.user.role === 'coordinator') {
      const [existing] = await pool.query('SELECT club_id FROM events WHERE id = ?', [id]);
      if (existing.length === 0) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const [mapping] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [existing[0].club_id, req.user.id]
      );
      if (mapping.length === 0) {
        return res.status(403).json({ success: false, message: 'Unauthorized to update this event.' });
      }
    }

    await pool.query(
      `UPDATE events SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        club_id = COALESCE(?, club_id),
        category_id = COALESCE(?, category_id),
        venue_id = COALESCE(?, venue_id),
        event_date = COALESCE(?, event_date),
        start_time = COALESCE(?, start_time),
        end_time = COALESCE(?, end_time),
        registration_deadline = COALESCE(?, registration_deadline),
        max_capacity = COALESCE(?, max_capacity),
        registration_fee = COALESCE(?, registration_fee),
        status = COALESCE(?, status)
      WHERE id = ?`,
      [
        title, description, club_id, category_id, venue_id,
        event_date, start_time, end_time, registration_deadline,
        max_capacity, registration_fee, status, id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/events/:id/approve (Admin Only)
const approveEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [events] = await pool.query('SELECT id, title, created_by FROM events WHERE id = ?', [id]);
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    // Trigger trg_prevent_venue_overlap will execute here automatically
    await pool.query(
      `UPDATE events 
       SET approval_status = 'approved', 
           status = 'registration_open', 
           rejection_reason = NULL 
       WHERE id = ?`,
      [id]
    );

    // Notify the coordinator
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
       VALUES (?, 'Event Approved', ?, 'success', 'event', ?)`,
      [
        events[0].created_by,
        `Your event "${events[0].title}" has been approved and is now open for registration.`,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: `Event "${events[0].title}" has been approved successfully.`
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/events/:id/reject (Admin Only)
const rejectEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const [events] = await pool.query('SELECT id, title, created_by FROM events WHERE id = ?', [id]);
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    await pool.query(
      `UPDATE events 
       SET approval_status = 'rejected', 
           status = 'draft', 
           rejection_reason = ? 
       WHERE id = ?`,
      [reason || 'Event did not meet administrative compliance guidelines.', id]
    );

    // Notify coordinator
    await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
       VALUES (?, 'Event Rejected', ?, 'alert', 'event', ?)`,
      [
        events[0].created_by,
        `Your event "${events[0].title}" was rejected: ${reason || 'Administrative review'}`,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: `Event "${events[0].title}" marked as rejected.`
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if event has registrations
    const [regs] = await pool.query('SELECT COUNT(*) AS count FROM registrations WHERE event_id = ?', [id]);
    if (regs[0].count > 0 && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete event with existing registrations. Mark it as cancelled instead.'
      });
    }

    await pool.query('DELETE FROM events WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  approveEvent,
  rejectEvent,
  deleteEvent
};
