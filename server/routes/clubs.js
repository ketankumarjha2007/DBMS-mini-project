const express = require('express');
const router = express.Router();
const clubsController = require('../controllers/clubsController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', clubsController.getAllClubs);
router.get('/:id', clubsController.getClubById);
router.post('/', authenticate, authorize(['admin']), clubsController.createClub);
router.put('/:id', authenticate, authorize(['admin']), clubsController.updateClub);
router.delete('/:id', authenticate, authorize(['admin']), clubsController.deleteClub);

module.exports = router;
