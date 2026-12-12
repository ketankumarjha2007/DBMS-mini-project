const pool = require('../config/db');

// GET /api/clubs
const getAllClubs = async (req, res, next) => {
  try {
    const [clubs] = await pool.query(`
      SELECT 
        c.id, c.club_name, c.club_code, c.description, c.category, c.established_year, c.status,
        u.id AS lead_coordinator_id, u.full_name AS lead_coordinator_name, u.email AS lead_coordinator_email,
        COUNT(DISTINCT e.id) AS total_events,
        COUNT(DISTINCT r.id) AS total_registrations
      FROM clubs c
      LEFT JOIN users u ON c.lead_coordinator_id = u.id
      LEFT JOIN events e ON c.id = e.club_id
      LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
      GROUP BY c.id, u.id
      ORDER BY c.club_name ASC
    `);

    return res.status(200).json({ success: true, count: clubs.length, clubs });
  } catch (error) {
    next(error);
  }
};

// GET /api/clubs/:id
const getClubById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [clubs] = await pool.query(
      `SELECT c.*, u.full_name AS lead_coordinator_name, u.email AS lead_coordinator_email
       FROM clubs c
       LEFT JOIN users u ON c.lead_coordinator_id = u.id
       WHERE c.id = ?`,
      [id]
    );

    if (clubs.length === 0) {
      return res.status(404).json({ success: false, message: 'Club not found.' });
    }

    // Get coordinators
    const [coordinators] = await pool.query(
      `SELECT cc.id, cc.designation, cc.assigned_at, u.id AS user_id, u.full_name, u.email
       FROM club_coordinators cc
       JOIN users u ON cc.user_id = u.id
       WHERE cc.club_id = ?`,
      [id]
    );

    // Get club's events
    const [events] = await pool.query(
      `SELECT e.id, e.title, e.event_date, e.start_time, e.status, e.approval_status, v.venue_name,
              COUNT(DISTINCT r.id) AS registered_count
       FROM events e
       JOIN venues v ON e.venue_id = v.id
       LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
       WHERE e.club_id = ?
       GROUP BY e.id, v.venue_name
       ORDER BY e.event_date DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      club: {
        ...clubs[0],
        coordinators,
        events
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/clubs (Admin Only)
const createClub = async (req, res, next) => {
  try {
    const { club_name, club_code, description, category, lead_coordinator_id, established_year } = req.body;

    const [result] = await pool.query(
      `INSERT INTO clubs (club_name, club_code, description, category, lead_coordinator_id, established_year)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [club_name, club_code.toUpperCase(), description, category || 'Technical', lead_coordinator_id || null, established_year || 2026]
    );

    // If lead coordinator was assigned, also insert into club_coordinators
    if (lead_coordinator_id) {
      await pool.query(
        `INSERT IGNORE INTO club_coordinators (club_id, user_id, designation) VALUES (?, ?, 'Lead Coordinator')`,
        [result.insertId, lead_coordinator_id]
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Club registered successfully.',
      clubId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/clubs/:id (Admin Only)
const updateClub = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { club_name, club_code, description, category, lead_coordinator_id, established_year, status } = req.body;

    const [existing] = await pool.query('SELECT id FROM clubs WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Club not found.' });
    }

    if (status && !['active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'active' or 'inactive'." });
    }

    await pool.query(
      `UPDATE clubs SET
        club_name = COALESCE(?, club_name),
        club_code = COALESCE(?, club_code),
        description = COALESCE(?, description),
        category = COALESCE(?, category),
        lead_coordinator_id = COALESCE(?, lead_coordinator_id),
        established_year = COALESCE(?, established_year),
        status = COALESCE(?, status)
       WHERE id = ?`,
      [
        club_name ?? null,
        club_code ? club_code.toUpperCase() : null,
        description ?? null,
        category ?? null,
        lead_coordinator_id ?? null,
        established_year ?? null,
        status ?? null,
        id
      ]
    );

    return res.status(200).json({ success: true, message: 'Club details updated.' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/clubs/:id (Admin Only)
const deleteClub = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT id, club_name FROM clubs WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Club not found.' });
    }

    const [events] = await pool.query('SELECT COUNT(*) AS count FROM events WHERE club_id = ?', [id]);
    if (events[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete club that has registered events. Deactivate it instead.'
      });
    }

    await pool.query('DELETE FROM clubs WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: `Club "${existing[0].club_name}" deleted successfully.` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllClubs,
  getClubById,
  createClub,
  updateClub,
  deleteClub
};
