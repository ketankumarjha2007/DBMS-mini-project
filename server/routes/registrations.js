const express = require('express');
const router = express.Router();
const registrationsController = require('../controllers/registrationsController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize(['student']), registrationsController.registerForEvent);
router.get('/my', authenticate, authorize(['student']), registrationsController.getMyRegistrations);
router.get('/event/:eventId', authenticate, authorize(['admin', 'coordinator']), registrationsController.getEventRegistrations);
router.delete('/:id', authenticate, authorize(['student']), registrationsController.cancelRegistration);

module.exports = router;
