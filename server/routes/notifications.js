const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, notificationsController.getNotifications);
router.patch('/:id/read', authenticate, notificationsController.markAsRead);
router.post('/read-all', authenticate, notificationsController.markAllAsRead);

module.exports = router;
