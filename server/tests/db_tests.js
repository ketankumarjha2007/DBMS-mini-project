const pool = require('../config/db');
const { generatePDFCertificate } = require('../services/certificateService');

async function runTests() {
  console.log('========================================================');
  console.log('🧪 campusEvents – Automated Database & Backend Test Suite');
  console.log('========================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // Test 1: Database Connectivity & Version
    console.log('\n[Group 1: Database Connectivity]');
    const [ver] = await pool.query('SELECT VERSION() AS version, DATABASE() AS db_name');
    assert(ver.length > 0 && ver[0].db_name === 'campusevents_db', 'Connected to campusevents_db database', `Found: ${ver[0]?.db_name}`);

    // Test 2: Core Table Entity Integrity
    console.log('\n[Group 2: Core Table Cardinality]');
    const [tables] = await pool.query('SHOW TABLES');
    const tableNames = tables.map(t => Object.values(t)[0]);
    const requiredTables = ['users', 'students', 'clubs', 'venues', 'events', 'registrations', 'attendance', 'certificates'];
    const allExist = requiredTables.every(rt => tableNames.includes(rt));
    assert(allExist, 'All 6 mandatory core entities + normalized tables exist', `Found: ${tableNames.join(', ')}`);

    // Test 3: Unique Constraint on Student USN
    console.log('\n[Group 3: Constraints & Integrity]');
    let duplicateUsnCaught = false;
    try {
      await pool.query(
        `INSERT INTO students (user_id, usn, department, semester, section, phone) 
         VALUES (1, '1BY23CS001', 'CSE', 3, 'A', '9999999999')`
      );
    } catch (e) {
      if (e.code === 'ER_DUP_ENTRY') duplicateUsnCaught = true;
    }
    assert(duplicateUsnCaught, 'Prevent duplicate student USN via UNIQUE constraint');

    // Test 4: Check Constraint on Semester (Must be 1-8)
    let invalidSemCaught = false;
    try {
      await pool.query(
        `INSERT INTO students (user_id, usn, department, semester, section, phone) 
         VALUES (1, '1BY23CS999', 'CSE', 12, 'A', '9999999999')`
      );
    } catch (e) {
      invalidSemCaught = true;
    }
    assert(invalidSemCaught, 'Enforce CHECK constraint (semester BETWEEN 1 AND 8)');

    // Test 5: Stored Procedure - Duplicate Registration Rollback
    console.log('\n[Group 4: Stored Procedures & Transactions]');
    // Event 1, Student 1 is already registered in seed data
    const [dupRegResult] = await pool.query(
      `CALL sp_register_student_for_event(1, 1, 'TEST-TOKEN-DUP', 'qr_dup', @p_reg_id, @p_code, @p_msg);
       SELECT @p_code AS code, @p_msg AS msg;`
    );
    const dupRegOut = dupRegResult[1][0];
    assert(dupRegOut.code === 'ERR_DUPLICATE_REGISTRATION', 'Stored Procedure sp_register_student_for_event rollbacks duplicate registration', dupRegOut.msg);

    // Test 6: Stored Procedure - QR Check-in Duplicate Prevention
    // Event 1, Registration 1 is already PRESENT in seed data
    const [dupAttResult] = await pool.query(
      `CALL sp_mark_event_attendance(1, 'REG-TOK-E1-S1-0001', 2, 'QR_SCAN', @p_code, @p_name, @p_usn, @p_msg);
       SELECT @p_code AS code, @p_msg AS msg;`
    );
    const dupAttOut = dupAttResult[1][0];
    assert(dupAttOut.code === 'ERR_ALREADY_CHECKED_IN', 'Stored Procedure sp_mark_event_attendance prevents duplicate check-ins', dupAttOut.msg);

    // Test 7: Stored Procedure - Certificate Ineligible without PRESENT
    // Event 2, Registration 18 was ABSENT in seed data
    const [ineligibleCertResult] = await pool.query(
      `CALL sp_generate_certificate_record(18, 'CERT-INELIGIBLE', 'dummy.pdf', 'dummyhash', @p_cert_id, @p_code, @p_msg);
       SELECT @p_code AS code, @p_msg AS msg;`
    );
    const ineligOut = ineligibleCertResult[1][0];
    assert(ineligOut.code === 'ERR_ATTENDANCE_NOT_VERIFIED', 'Stored Procedure rejects certificate issuance for non-PRESENT students', ineligOut.msg);

    // Test 8: Trigger - Venue Overlap Prevention
    console.log('\n[Group 5: Triggers]');
    let venueOverlapCaught = false;
    try {
      // Try to create an approved event at Venue 1 on the same date/time as Event 4 (2026 upcoming)
      const [ev4] = await pool.query('SELECT event_date, start_time, end_time, venue_id FROM events WHERE id = 4');
      if (ev4.length > 0) {
        await pool.query(
          `INSERT INTO events (title, description, club_id, category_id, venue_id, event_date, start_time, end_time, registration_deadline, max_capacity, approval_status, status, created_by)
           VALUES ('Conflicting Test Event', 'Description', 1, 1, ?, ?, ?, ?, NOW(), 100, 'approved', 'published', 2)`,
          [ev4[0].venue_id, ev4[0].event_date, ev4[0].start_time, ev4[0].end_time]
        );
      }
    } catch (e) {
      if (e.sqlState === '45000') venueOverlapCaught = true;
    }
    assert(venueOverlapCaught, 'Trigger trg_prevent_venue_overlap blocks overlapping bookings with SQLSTATE 45000');

    // Test 9: Views Operational Verification
    console.log('\n[Group 6: Database Views]');
    const [view1] = await pool.query('SELECT COUNT(*) AS count FROM upcoming_events_view');
    assert(view1[0].count > 0, 'View upcoming_events_view returns operational data', `Rows: ${view1[0].count}`);

    const [view2] = await pool.query('SELECT COUNT(*) AS count FROM event_registration_summary');
    assert(view2[0].count > 0, 'View event_registration_summary computes analytics', `Rows: ${view2[0].count}`);

    const [view3] = await pool.query('SELECT COUNT(*) AS count FROM student_participation_view');
    assert(view3[0].count > 0, 'View student_participation_view aggregates student attendance rate', `Rows: ${view3[0].count}`);

    // Test 10: PDFKit Certificate Physical Generation
    console.log('\n[Group 7: PDF Certificate Generation Service]');
    const testCertPath = await generatePDFCertificate({
      certificateNumber: 'TEST-CERT-AUTORUN-001',
      verificationHash: 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      studentName: 'Aditya Sen',
      studentUsn: '1BY23CS001',
      eventTitle: 'Automated Test Championship',
      eventDate: new Date(),
      clubName: 'CodeChef Campus Chapter',
      issueDate: new Date()
    });
    assert(testCertPath && testCertPath.endsWith('.pdf'), 'PDFKit generates valid landscape certificate file', `File: ${testCertPath}`);

  } catch (err) {
    console.error('Fatal Test Exception:', err);
    failed++;
  } finally {
    console.log('\n========================================================');
    console.log(`📊 Test Summary: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
    console.log('========================================================');
    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  }
}

if (require.main === module) {
  runTests();
}

module.exports = runTests;
