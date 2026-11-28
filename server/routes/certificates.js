const express = require('express');
const router = express.Router();
const certificatesController = require('../controllers/certificatesController');
const { authenticate, authorize } = require('../middleware/auth');

// Public verification
router.get('/verify/:identifier', certificatesController.verifyCertificatePublic);

// Authenticated certificate access
router.get('/my', authenticate, authorize(['student']), certificatesController.getMyCertificates);
router.post('/generate/:registrationId', authenticate, authorize(['admin', 'coordinator']), certificatesController.generateCertificate);
router.get('/:id/download', authenticate, certificatesController.downloadCertificate);

module.exports = router;
