const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const pool = require('../config/db');
const { generatePDFCertificate } = require('../services/certificateService');
const { generateCertificateInternal } = require('../services/certificateIssuer');

// POST /api/certificates/generate/:registrationId
const generateCertificate = async (req, res, next) => {
  try {
    const { registrationId } = req.params;

    // Fetch registration, student, event and attendance info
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
       WHERE r.id = ?`,
      [registrationId]
    );

    if (details.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }

    const reg = details[0];

    // Check coordinator permission
    if (req.user.role === 'coordinator') {
      const [coord] = await pool.query(
        'SELECT id FROM club_coordinators WHERE club_id = ? AND user_id = ?',
        [reg.club_id, req.user.id]
      );
      if (coord.length === 0) {
        return res.status(403).json({ success: false, message: 'Unauthorized to issue certificates for this event.' });
      }
    }

    // MANDATORY RULE: Attendance MUST be PRESENT
    if (reg.attendance_status !== 'PRESENT') {
      return res.status(400).json({
        success: false,
        message: 'Ineligible for certificate: Student attendance has not been verified as PRESENT.'
      });
    }

    // Generate or fetch certificate using core engine
    const certResult = await generateCertificateInternal(registrationId);

    return res.status(201).json({
      success: true,
      message: 'Certificate generated and verified successfully.',
      certificate: certResult
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/certificates/my (Student's certificates)
const getMyCertificates = async (req, res, next) => {
  try {
    const studentId = req.user.student_id;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }

    // Auto-reconciliation: If attendance is marked PRESENT for any registration but certificate
    // was not generated yet, automatically generate it on the fly!
    const [unissued] = await pool.query(
      `SELECT r.id
       FROM registrations r
       JOIN attendance a ON r.id = a.registration_id
       LEFT JOIN certificates cert ON r.id = cert.registration_id
       WHERE r.student_id = ? AND a.status = 'PRESENT' AND cert.id IS NULL`,
      [studentId]
    );

    for (const row of unissued) {
      try {
        await generateCertificateInternal(row.id);
      } catch (err) {
        console.error('Auto certificate generation error in getMyCertificates:', err);
      }
    }

    const [certs] = await pool.query(
      `SELECT 
        cert.id,
        cert.certificate_number,
        cert.verification_hash,
        cert.issue_date,
        cert.download_count,
        e.title AS event_title,
        e.event_date,
        c.club_name,
        c.club_code,
        u.full_name AS student_name,
        s.usn AS student_usn
       FROM certificates cert
       JOIN registrations r ON cert.registration_id = r.id
       JOIN events e ON cert.event_id = e.id
       JOIN clubs c ON e.club_id = c.id
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE cert.student_id = ?
       ORDER BY cert.created_at DESC`,
      [studentId]
    );

    return res.status(200).json({
      success: true,
      count: certs.length,
      certificates: certs
    });
  } catch (error) {
    next(error);
  }
};

// Helper to send PDF file safely and regenerate on the fly if needed
const deliverCertificatePDF = async (cert, res) => {
  let absolutePath = path.join(__dirname, '..', cert.pdf_file_path);

  // If PDF doesn't exist on disk (e.g. fresh clone or missing file), regenerate it dynamically
  if (!fs.existsSync(absolutePath)) {
    const [fullData] = await pool.query(
      `SELECT cert.*, u.full_name AS student_name, s.usn AS student_usn, e.title AS event_title, e.event_date, c.club_name
       FROM certificates cert
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN events e ON cert.event_id = e.id
       JOIN clubs c ON e.club_id = c.id
       WHERE cert.id = ?`,
      [cert.id]
    );
    if (fullData.length > 0) {
      await generatePDFCertificate({
        certificateNumber: fullData[0].certificate_number,
        verificationHash: fullData[0].verification_hash,
        studentName: fullData[0].student_name,
        studentUsn: fullData[0].student_usn,
        eventTitle: fullData[0].event_title,
        eventDate: fullData[0].event_date,
        clubName: fullData[0].club_name,
        issueDate: fullData[0].issue_date
      });
    }
  }

  // Increment download count in MySQL
  await pool.query('UPDATE certificates SET download_count = download_count + 1 WHERE id = ?', [cert.id]);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${cert.certificate_number}.pdf"`);
  return res.sendFile(absolutePath);
};

// GET /api/certificates/:id/download (Download PDF by ID)
const downloadCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [certs] = await pool.query(
      `SELECT cert.*, s.user_id AS student_user_id, e.club_id
       FROM certificates cert
       JOIN students s ON cert.student_id = s.id
       JOIN events e ON cert.event_id = e.id
       WHERE cert.id = ?`,
      [id]
    );

    if (certs.length === 0) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    return await deliverCertificatePDF(certs[0], res);
  } catch (error) {
    next(error);
  }
};

// GET /api/certificates/public-download/:identifier (Public Download by Cert Number, Hash, or ID)
const downloadCertificatePublic = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const cleanId = identifier.trim();

    const [certs] = await pool.query(
      `SELECT cert.*, s.user_id AS student_user_id, e.club_id
       FROM certificates cert
       JOIN students s ON cert.student_id = s.id
       JOIN events e ON cert.event_id = e.id
       WHERE cert.certificate_number = ? OR cert.verification_hash = ? OR cert.id = ?`,
      [cleanId, cleanId, isNaN(cleanId) ? -1 : parseInt(cleanId, 10)]
    );

    if (certs.length === 0) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    return await deliverCertificatePDF(certs[0], res);
  } catch (error) {
    next(error);
  }
};

// GET /api/certificates/verify/:identifier (Public Certificate Verification Endpoint)
const verifyCertificatePublic = async (req, res, next) => {
  try {
    const { identifier } = req.params;

    const [certs] = await pool.query(
      `SELECT 
        cert.id,
        cert.certificate_number,
        cert.verification_hash,
        cert.issue_date,
        u.full_name AS student_name,
        s.usn AS student_usn,
        s.department,
        e.title AS event_title,
        e.event_date,
        c.club_name,
        c.club_code
       FROM certificates cert
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN events e ON cert.event_id = e.id
       JOIN clubs c ON e.club_id = c.id
       WHERE cert.certificate_number = ? OR cert.verification_hash = ?`,
      [identifier.trim(), identifier.trim()]
    );

    if (certs.length === 0) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'Invalid certificate. No record matches the given certificate serial or hash.'
      });
    }

    const cert = certs[0];

    return res.status(200).json({
      success: true,
      valid: true,
      message: 'Certificate authentic and verified by BMSIT&M campusEvents System.',
      data: {
        id: cert.id,
        certificateNumber: cert.certificate_number,
        verificationHash: cert.verification_hash,
        studentName: cert.student_name,
        studentUsn: cert.student_usn,
        department: cert.department,
        eventTitle: cert.event_title,
        eventDate: cert.event_date,
        clubName: cert.club_name,
        issueDate: cert.issue_date,
        institution: 'BMS Institute of Technology & Management'
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateCertificate,
  getMyCertificates,
  downloadCertificate,
  downloadCertificatePublic,
  verifyCertificatePublic
};
