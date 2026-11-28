const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedRealAccounts() {
  const connection = await pool.getConnection();
  try {
    console.log('Seeding real accounts requested by user...');
    await connection.beginTransaction();

    const passwordHash = await bcrypt.hash('Ketan@2007', 10);

    // 1. Admin Account
    console.log('Creating Admin account: ketankumarjha70@gmail.com');
    await connection.query(`
      INSERT INTO users (email, password_hash, role, full_name, is_active)
      VALUES (?, ?, 'admin', 'Ketan Kumar Jha', TRUE)
      ON DUPLICATE KEY UPDATE 
        password_hash = VALUES(password_hash),
        full_name = VALUES(full_name),
        role = 'admin',
        is_active = TRUE
    `, ['ketankumarjha70@gmail.com', passwordHash]);

    // 2. Club Coordinator Account
    console.log('Creating Coordinator account: 25ug1bycs0839@bmsit.in');
    await connection.query(`
      INSERT INTO users (email, password_hash, role, full_name, is_active)
      VALUES (?, ?, 'coordinator', 'Technical Coordinator', TRUE)
      ON DUPLICATE KEY UPDATE 
        password_hash = VALUES(password_hash),
        full_name = VALUES(full_name),
        role = 'coordinator',
        is_active = TRUE
    `, ['25ug1bycs0839@bmsit.in', passwordHash]);

    // Fetch coordinator user id
    const [[coordUser]] = await connection.query(`SELECT id FROM users WHERE email = ?`, ['25ug1bycs0839@bmsit.in']);
    const coordId = coordUser.id;

    // 3. Create 1 Real Club
    console.log('Creating 1 Real Club: BMSIT Tech Club');
    await connection.query(`
      INSERT INTO clubs (club_name, club_code, description, category, lead_coordinator_id, established_year, status)
      VALUES (?, ?, ?, 'Technical', ?, 2022, 'active')
      ON DUPLICATE KEY UPDATE
        description = VALUES(description),
        lead_coordinator_id = VALUES(lead_coordinator_id),
        status = 'active'
    `, ['BMSIT Tech Club', 'TECH-BMSIT', 'Official Technology & Innovation Club of BMSIT&M', coordId]);

    const [[clubRow]] = await connection.query(`SELECT id FROM clubs WHERE club_code = ?`, ['TECH-BMSIT']);
    const clubId = clubRow.id;

    // 4. Link Coordinator to Club in club_coordinators
    console.log('Linking Coordinator to Club in club_coordinators...');
    await connection.query(`
      INSERT INTO club_coordinators (club_id, user_id, designation)
      VALUES (?, ?, 'Lead Coordinator')
      ON DUPLICATE KEY UPDATE designation = 'Lead Coordinator'
    `, [clubId, coordId]);

    // 5. Create 1 Real Student Account
    console.log('Creating Student account: student@bmsit.in');
    await connection.query(`
      INSERT INTO users (email, password_hash, role, full_name, is_active)
      VALUES (?, ?, 'student', 'Rohan Sharma', TRUE)
      ON DUPLICATE KEY UPDATE 
        password_hash = VALUES(password_hash),
        full_name = VALUES(full_name),
        role = 'student',
        is_active = TRUE
    `, ['student@bmsit.in', passwordHash]);

    const [[studentUser]] = await connection.query(`SELECT id FROM users WHERE email = ?`, ['student@bmsit.in']);
    const studentUserId = studentUser.id;

    // Create student profile
    await connection.query(`
      INSERT INTO students (user_id, usn, department, semester, section, phone)
      VALUES (?, '1BY23CS001', 'Computer Science and Engineering', 4, 'A', '9876543210')
      ON DUPLICATE KEY UPDATE
        department = VALUES(department),
        semester = VALUES(semester),
        section = VALUES(section),
        phone = VALUES(phone)
    `, [studentUserId]);

    await connection.commit();
    console.log('✓ Successfully inserted/updated real accounts, club, and student profile!');
  } catch (err) {
    await connection.rollback();
    console.error('Error seeding real accounts:', err);
    process.exit(1);
  } finally {
    connection.release();
    process.exit(0);
  }
}

seedRealAccounts();
