const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/create-order', authenticate, authorize(['student']), paymentsController.createOrder);
router.post('/verify', authenticate, authorize(['student']), paymentsController.verifyPayment);
router.post('/mark-failed', authenticate, authorize(['student']), paymentsController.markPaymentFailed);

module.exports = router;
