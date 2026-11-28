const express = require('express');
const router = express.Router();
const venuesController = require('../controllers/venuesController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', venuesController.getAllVenues);
router.get('/:id', venuesController.getVenueById);
router.post('/', authenticate, authorize(['admin']), venuesController.createVenue);
router.put('/:id', authenticate, authorize(['admin']), venuesController.updateVenue);

module.exports = router;
