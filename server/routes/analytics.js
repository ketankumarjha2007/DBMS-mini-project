const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/admin', authenticate, authorize(['admin']), analyticsController.getAdminAnalytics);
router.get('/coordinator', authenticate, authorize(['coordinator', 'admin']), analyticsController.getCoordinatorAnalytics);
router.get('/student', authenticate, authorize(['student']), analyticsController.getStudentAnalytics);

module.exports = router;
