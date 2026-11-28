const crypto = require('crypto');
const pool = require('../config/db');
const { generatePDFCertificate } = require('../services/certificateService');

async function testGenerate() {
  const [details] = await pool.query(
    `SELECT 
      r.id AS registration_id,
      r.event_id,
      r.student_id,
      e.title AS event_title,
      e.event_date,
      e.club_id,
      c.club_name,
      u.full_name AS student_name,
      s.usn AS student_usn,
      IFNULL(a.status, 'NOT_MARKED') AS attendance_status,
      cert.id AS existing_cert_id
     FROM registrations r
     JOIN events e ON r.event_id = e.id
     JOIN clubs c ON e.club_id = c.id
     JOIN students s ON r.student_id = s.id
     JOIN users u ON s.user_id = u.id
     LEFT JOIN attendance a ON r.id = a.registration_id
     LEFT JOIN certificates cert ON r.id = cert.registration_id
     WHERE r.id = 1`
  );

  console.log('Registration 1 details:', details[0]);
  const reg = details[0];

  const certSerial = `CAMPUS-2026-E${reg.event_id}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const rawPayload = `${certSerial}-${reg.student_usn}-${reg.event_id}-${Date.now()}`;
  const verificationHash = crypto.createHash('sha256').update(rawPayload).digest('hex');

  console.log('Generating PDF for:', certSerial);
  const pdfPath = await generatePDFCertificate({
    certificateNumber: certSerial,
    verificationHash,
    studentName: reg.student_name,
    studentUsn: reg.student_usn,
    eventTitle: reg.event_title,
    eventDate: reg.event_date,
    clubName: reg.club_name,
    issueDate: new Date()
  });

  console.log('Generated PDF path:', pdfPath);

  const [results] = await pool.query(
    `CALL sp_generate_certificate_record(?, ?, ?, ?, @p_certificate_id, @p_status_code, @p_message);
     SELECT @p_certificate_id AS certificate_id, @p_status_code AS status_code, @p_message AS message;`,
    [reg.registration_id, certSerial, pdfPath, verificationHash]
  );

  console.log('SP Results:', results[1][0]);
  process.exit(0);
}

testGenerate();
