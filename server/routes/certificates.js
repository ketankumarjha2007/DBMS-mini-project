const express = require('express');
const router = express.Router();
const certificatesController = require('../controllers/certificatesController');
const { authenticate, authorize } = require('../middleware/auth');

// Public verification & public downloads
router.get('/verify/:identifier', certificatesController.verifyCertificatePublic);
router.get('/public-download/:identifier', certificatesController.downloadCertificatePublic);
router.get('/:id/download', certificatesController.downloadCertificate);

// Authenticated certificate access
router.get('/my', authenticate, authorize(['student']), certificatesController.getMyCertificates);
router.post('/generate/:registrationId', authenticate, authorize(['admin', 'coordinator']), certificatesController.generateCertificate);

module.exports = router;
