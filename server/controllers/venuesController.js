const pool = require('../config/db');

// GET /api/venues
const getAllVenues = async (req, res, next) => {
  try {
    const [venues] = await pool.query(`
      SELECT 
        v.id, v.venue_name, v.building, v.floor_level, v.capacity, v.facilities, v.is_available,
        COUNT(DISTINCT e.id) AS total_events_booked
      FROM venues v
      LEFT JOIN events e ON v.id = e.venue_id AND e.status != 'cancelled'
      GROUP BY v.id
      ORDER BY v.building, v.venue_name
    `);

    return res.status(200).json({ success: true, count: venues.length, venues });
  } catch (error) {
    next(error);
  }
};

// GET /api/venues/:id
const getVenueById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [venues] = await pool.query('SELECT * FROM venues WHERE id = ?', [id]);
    if (venues.length === 0) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    // Schedule / Booked slots for this venue
    const [schedule] = await pool.query(
      `SELECT e.id, e.title, e.event_date, e.start_time, e.end_time, e.approval_status, c.club_name
       FROM events e
       JOIN clubs c ON e.club_id = c.id
       WHERE e.venue_id = ? AND e.event_date >= CURDATE() AND e.status != 'cancelled'
       ORDER BY e.event_date, e.start_time`,
      [id]
    );

    return res.status(200).json({ success: true, venue: venues[0], schedule });
  } catch (error) {
    next(error);
  }
};

// POST /api/venues (Admin Only)
const createVenue = async (req, res, next) => {
  try {
    const { venue_name, building, floor_level, capacity, facilities, is_available } = req.body;

    const [result] = await pool.query(
      `INSERT INTO venues (venue_name, building, floor_level, capacity, facilities, is_available)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [venue_name, building, floor_level || 'Ground Floor', capacity, facilities, is_available !== undefined ? is_available : true]
    );

    return res.status(201).json({
      success: true,
      message: 'Venue registered successfully.',
      venueId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/venues/:id (Admin Only)
const updateVenue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { venue_name, building, floor_level, capacity, facilities, is_available } = req.body;

    await pool.query(
      `UPDATE venues SET
        venue_name = COALESCE(?, venue_name),
        building = COALESCE(?, building),
        floor_level = COALESCE(?, floor_level),
        capacity = COALESCE(?, capacity),
        facilities = COALESCE(?, facilities),
        is_available = COALESCE(?, is_available)
       WHERE id = ?`,
      [venue_name, building, floor_level, capacity, facilities, is_available, id]
    );

    return res.status(200).json({ success: true, message: 'Venue updated successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllVenues,
  getVenueById,
  createVenue,
  updateVenue
};
