const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/eventsController');
const { authenticate, authorize } = require('../middleware/auth');

// Optional auth for public browsing with student context
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return authenticate(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, eventsController.getAllEvents);
router.get('/:id', optionalAuth, eventsController.getEventById);

// Protected routes
router.post('/', authenticate, authorize(['admin', 'coordinator']), eventsController.createEvent);
router.put('/:id', authenticate, authorize(['admin', 'coordinator']), eventsController.updateEvent);
router.patch('/:id/cancel', authenticate, authorize(['admin', 'coordinator']), eventsController.cancelEvent);
router.delete('/:id', authenticate, authorize(['admin', 'coordinator']), eventsController.deleteEvent);

// Admin moderation
router.patch('/:id/approve', authenticate, authorize(['admin']), eventsController.approveEvent);
router.patch('/:id/reject', authenticate, authorize(['admin']), eventsController.rejectEvent);

module.exports = router;
