const pool = require('../config/db');

async function seedRealEvent() {
  const connection = await pool.getConnection();
  try {
    console.log('Seeding real upcoming event for BMSIT Tech Club...');
    await connection.beginTransaction();

    // 1. Get BMSIT Tech Club
    const [[club]] = await connection.query(`SELECT id, lead_coordinator_id FROM clubs WHERE club_code = 'TECH-BMSIT'`);
    if (!club) {
      throw new Error('BMSIT Tech Club not found!');
    }

    // 2. Get Category (Technical & Coding)
    const [[cat]] = await connection.query(`SELECT id FROM event_categories WHERE category_name LIKE '%Technical%' LIMIT 1`);
    const catId = cat ? cat.id : 1;

    // 3. Get Venue (Main Auditorium or Seminar Hall)
    const [[venue]] = await connection.query(`SELECT id, capacity FROM venues WHERE venue_name LIKE '%Auditorium%' LIMIT 1`);
    const venueId = venue ? venue.id : 1;
    const capacity = venue ? venue.capacity : 200;

    // 4. Insert or Update Event
    const title = 'BMSIT HackMatrix 2026: Campus 24hr Hackathon';
    const description = 'Annual 24-hour campus hackathon organized by BMSIT Tech Club. Build generative AI solutions, full-stack web applications, and embedded IoT systems with mentorship from industry engineers. Open to all engineering students.';

    await connection.query(`
      INSERT INTO events (
        title, description, club_id, category_id, venue_id,
        event_date, start_time, end_time, registration_deadline,
        max_capacity, registration_fee, approval_status, status, created_by
      ) VALUES (?, ?, ?, ?, ?, '2026-12-15', '09:00:00', '18:00:00', '2026-12-14 23:59:59', ?, 0.00, 'approved', 'registration_open', ?)
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        approval_status = 'approved',
        status = 'registration_open'
    `, [title, description, club.id, catId, venueId, Math.min(150, capacity), club.lead_coordinator_id]);

    await connection.commit();
    console.log('✓ Successfully created real approved event: "BMSIT HackMatrix 2026: Campus 24hr Hackathon"');
  } catch (err) {
    await connection.rollback();
    console.error('Error seeding event:', err);
  } finally {
    connection.release();
    process.exit(0);
  }
}

seedRealEvent();
