const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const [categories] = await pool.query(`
      SELECT ec.*, COUNT(e.id) AS event_count
      FROM event_categories ec
      LEFT JOIN events e ON ec.id = e.category_id AND e.approval_status = 'approved'
      GROUP BY ec.id
      ORDER BY ec.category_name ASC
    `);
    return res.status(200).json({ success: true, count: categories.length, categories });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
