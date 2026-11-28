const crypto = require('crypto');
const pool = require('../config/db');
const { generatePDFCertificate } = require('./certificateService');

/**
 * Core engine to automatically generate and persist a participation certificate
 * for a registration that has verified attendance (status = 'PRESENT').
 * @param {number} registrationId
 * @returns {Promise<Object>} Certificate record details
 */
async function generateCertificateInternal(registrationId) {
  // 1. Fetch registration, student, event, and attendance details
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
      cert.id AS existing_cert_id,
      cert.certificate_number AS existing_cert_number
     FROM registrations r
     JOIN events e ON r.event_id = e.id
     JOIN clubs c ON e.club_id = c.id
     JOIN students s ON r.student_id = s.id
     JOIN users u ON s.user_id = u.id
     LEFT JOIN attendance a ON r.id = a.registration_id
     LEFT JOIN certificates cert ON r.id = cert.registration_id
     WHERE r.id = ?`,
    [registrationId]
  );

  if (details.length === 0) {
    throw new Error(`Registration record #${registrationId} not found.`);
  }

  const reg = details[0];

  // If already generated, return existing certificate record
  if (reg.existing_cert_id) {
    return {
      certificateId: reg.existing_cert_id,
      certificateNumber: reg.existing_cert_number,
      alreadyExisted: true
    };
  }

  // MANDATORY INVARIANT: Student MUST be marked PRESENT
  if (reg.attendance_status !== 'PRESENT') {
    throw new Error(`Student attendance is ${reg.attendance_status}. Must be marked PRESENT to issue certificate.`);
  }

  // 2. Generate unique Certificate Serial Number
  const certSerial = `CAMPUS-2026-E${reg.event_id}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  // 3. Generate SHA-256 integrity verification hash
  const rawPayload = `${certSerial}-${reg.student_usn}-${reg.event_id}-${Date.now()}`;
  const verificationHash = crypto.createHash('sha256').update(rawPayload).digest('hex');

  // 4. Generate high-resolution PDF certificate via PDFKit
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

  // 5. Atomic database insertion via stored procedure sp_generate_certificate_record
  const [results] = await pool.query(
    `CALL sp_generate_certificate_record(?, ?, ?, ?, @p_certificate_id, @p_status_code, @p_message);
     SELECT @p_certificate_id AS certificate_id, @p_status_code AS status_code, @p_message AS message;`,
    [registrationId, certSerial, pdfPath, verificationHash]
  );

  const outParams = Array.isArray(results) && results.length > 1 ? results[1][0] : null;

  if (!outParams || outParams.status_code !== 'SUCCESS') {
    throw new Error(outParams ? outParams.message : 'Stored procedure sp_generate_certificate_record failed.');
  }

  console.log(`✓ Automated Certificate Generated: [${certSerial}] for ${reg.student_name} (${reg.student_usn})`);

  return {
    certificateId: outParams.certificate_id,
    certificateNumber: certSerial,
    verificationHash,
    pdfPath,
    downloadUrl: `/api/certificates/${outParams.certificate_id}/download`
  };
}

module.exports = {
  generateCertificateInternal
};
