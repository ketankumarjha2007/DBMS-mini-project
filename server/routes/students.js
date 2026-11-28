const express = require('express');
const router = express.Router();
const studentsController = require('../controllers/studentsController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize(['admin', 'coordinator']), studentsController.getAllStudents);
router.get('/:id', authenticate, authorize(['admin', 'coordinator']), studentsController.getStudentById);

module.exports = router;
