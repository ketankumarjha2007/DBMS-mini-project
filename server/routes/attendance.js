const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/scan', authenticate, authorize(['admin', 'coordinator']), attendanceController.scanQRCode);
router.post('/manual', authenticate, authorize(['admin', 'coordinator']), attendanceController.markManualAttendance);
router.get('/event/:eventId', authenticate, authorize(['admin', 'coordinator']), attendanceController.getEventAttendance);
router.get('/my', authenticate, authorize(['student']), attendanceController.getMyAttendance);

module.exports = router;
