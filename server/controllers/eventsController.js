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

    let canManage = false;
    if (req.user) {
      if (req.user.role === 'admin') {
        canManage = true;
      } else if (req.user.role === 'coordinator' && Array.isArray(req.user.coordinatedClubs)) {
        canManage = req.user.coordinatedClubs.includes(event.club_id);
      }
    }

    return res.status(200).json({
      success: true,
      event: {
        ...event,
        isUserRegistered,
        userRegistration,
        can_manage: canManage
      }
    });
  } catch (error) {
    next(error);
  }
};

// Shared validation for createEvent and updateEvent
async function validateEventPayload({
  title,
  description,
  venue_id,
  event_date,
  start_time,
  end_time,
  registration_deadline,
  max_capacity,
  registration_fee,
  isCreate = false
}) {
  if (isCreate && (!title || !String(title).trim() || !description || !String(description).trim())) {
    return { status: 400, message: 'Event title and description are required.' };
  }

  if (event_date) {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const dateStr = String(event_date).slice(0, 10);

    if (isCreate && dateStr < todayStr) {
      return { status: 400, message: 'Event date cannot be in the past.' };
    }

    if (isCreate && dateStr === todayStr && start_time) {
      const startDt = new Date(`${dateStr}T${String(start_time).slice(0, 5)}:00`);
      if (!Number.isNaN(startDt.getTime()) && startDt < now) {
        return { status: 400, message: 'Event start time cannot be in the past.' };
      }
    }
  }

  if (start_time && end_time && String(end_time).slice(0, 5) <= String(start_time).slice(0, 5)) {
    return { status: 400, message: 'End time must be after start time.' };
  }

  if (registration_fee !== undefined && registration_fee !== null && Number(registration_fee) < 0) {
    return { status: 400, message: 'Registration fee cannot be negative.' };
  }

  if (max_capacity !== undefined && max_capacity !== null) {
    const cap = parseInt(max_capacity, 10);
    if (!Number.isFinite(cap) || cap < 1) {
      return { status: 400, message: 'Maximum capacity must be at least 1.' };
    }

    if (venue_id) {
      const [venues] = await pool.query(
        'SELECT id, venue_name, capacity, is_available FROM venues WHERE id = ?',
        [venue_id]
      );
      if (venues.length === 0) {
        return { status: 404, message: 'Selected venue does not exist.' };
      }
      if (!venues[0].is_available) {
        return { status: 400, message: `Selected venue "${venues[0].venue_name}" is currently unavailable.` };
      }
      if (cap > Number(venues[0].capacity)) {
        return {
          status: 400,
          message: `Event capacity (${cap}) cannot exceed ${venues[0].venue_name}'s maximum capacity of ${venues[0].capacity} seats.`
        };
      }
    }
  }

  if (registration_deadline && event_date && end_time) {
    const deadlineDt = new Date(registration_deadline);
    const eventEndDt = new Date(`${String(event_date).slice(0, 10)}T${String(end_time).slice(0, 5)}:00`);
    if (Number.isNaN(deadlineDt.getTime())) {
      return { status: 400, message: 'Invalid registration deadline.' };
    }
    if (isCreate && deadlineDt < new Date()) {
      return { status: 400, message: 'Registration deadline cannot be in the past.' };
    }
    if (!Number.isNaN(eventEndDt.getTime()) && deadlineDt > eventEndDt) {
      return { status: 400, message: 'Registration deadline cannot be after the event ends.' };
    }
  }

  return null;
}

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

    const validationErr = await validateEventPayload({
      title,
      description,
      venue_id,
      event_date,
      start_time,
      end_time,
      registration_deadline,
      max_capacity,
      registration_fee,
      isCreate: true
    });
    if (validationErr) {
      return res.status(validationErr.status).json({ success: false, message: validationErr.message });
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
        title.trim(),
        description.trim(),
        club_id,
        category_id,
        venue_id,
        event_date,
        start_time,
        end_time,
        registration_deadline,
        parseInt(max_capacity, 10),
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
    if (error.sqlState === '45000') {
      return res.status(409).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// Helper: verify admin or owning club coordinator
async function verifyEventOwnership(eventId, user) {
  const [events] = await pool.query(
    'SELECT id, title, club_id, venue_id, event_date, start_time, end_time, max_capacity, status FROM events WHERE id = ?',
    [eventId]
  );
  if (events.length === 0) {
    return { ok: false, status: 404, message: 'Event not found.' };
  }

  const event = events[0];
  if (user.role !== 'admin') {
    const [mapping] = await pool.query(
      'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
      [event.club_id, user.id]
    );
    if (mapping.length === 0) {
      return { ok: false, status: 403, message: 'Unauthorized: Only an admin or the hosting club coordinator can manage this event.' };
    }
  }

  return { ok: true, event };
}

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

    const authCheck = await verifyEventOwnership(id, req.user);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, message: authCheck.message });
    }

    // If coordinator tries to reassign club_id, verify they also coordinate the target club
    if (req.user.role === 'coordinator' && club_id && Number(club_id) !== authCheck.event.club_id) {
      const [targetMapping] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [club_id, req.user.id]
      );
      if (targetMapping.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to move this event to another club.'
        });
      }
    }

    // Validate venue capacity, time ordering, and fee
    const effectiveVenue = venue_id ?? authCheck.event.venue_id;
    const effectiveDate = event_date ?? authCheck.event.event_date;
    const effectiveStart = start_time || authCheck.event.start_time;
    const effectiveEnd = end_time || authCheck.event.end_time;
    const effectiveCap = max_capacity !== undefined && max_capacity !== null
      ? max_capacity
      : authCheck.event.max_capacity;

    const validationErr = await validateEventPayload({
      venue_id: effectiveVenue,
      event_date: effectiveDate,
      start_time: effectiveStart,
      end_time: effectiveEnd,
      registration_deadline,
      max_capacity: effectiveCap,
      registration_fee,
      isCreate: false
    });
    if (validationErr) {
      return res.status(validationErr.status).json({ success: false, message: validationErr.message });
    }

    // Capacity cannot go below the number already booked
    if (max_capacity !== undefined && max_capacity !== null) {
      const parsedCap = parseInt(max_capacity, 10);
      if (!Number.isFinite(parsedCap) || parsedCap < 1) {
        return res.status(400).json({
          success: false,
          message: 'Maximum capacity must be at least 1.'
        });
      }

      const [bookedRows] = await pool.query(
        "SELECT COUNT(*) AS booked_count FROM registrations WHERE event_id = ? AND status = 'confirmed'",
        [id]
      );
      const bookedCount = Number(bookedRows[0].booked_count || 0);
      if (parsedCap < bookedCount) {
        return res.status(400).json({
          success: false,
          message: `Capacity cannot be lower than the ${bookedCount} ${bookedCount === 1 ? 'seat' : 'seats'} already booked.`
        });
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
        title ?? null,
        description ?? null,
        club_id ?? null,
        category_id ?? null,
        venue_id ?? null,
        event_date ?? null,
        start_time ?? null,
        end_time ?? null,
        registration_deadline ?? null,
        max_capacity ?? null,
        registration_fee ?? null,
        status ?? null,
        id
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

// PATCH /api/events/:id/cancel
const cancelEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const authCheck = await verifyEventOwnership(id, req.user);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, message: authCheck.message });
    }

    if (authCheck.event.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This event is already cancelled.'
      });
    }

    await pool.query(
      `UPDATE events SET status = 'cancelled' WHERE id = ?`,
      [id]
    );

    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES (?, 'EVENT_CANCELLED', 'event', ?, ?)`,
      [req.user.id, id, `Event "${authCheck.event.title}" cancelled (records preserved).`]
    );

    return res.status(200).json({
      success: true,
      message: `Event "${authCheck.event.title}" has been cancelled. All existing records have been preserved.`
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

    const authCheck = await verifyEventOwnership(id, req.user);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, message: authCheck.message });
    }

    // Block deletion if any registrations or payments exist
    const [regs] = await pool.query('SELECT COUNT(*) AS count FROM registrations WHERE event_id = ?', [id]);
    const [pays] = await pool.query('SELECT COUNT(*) AS count FROM payments WHERE event_id = ?', [id]);

    if (regs[0].count > 0 || pays[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete an event with existing registrations or payments. Cancel the event instead.'
      });
    }

    await pool.query('DELETE FROM events WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: `Event "${authCheck.event.title}" deleted permanently.`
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
  cancelEvent,
  approveEvent,
  rejectEvent,
  deleteEvent
};
