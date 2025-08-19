
const express = require('express');
const router = express.Router();
const {
  getAppointments,
  getMyAppointments,
  bookAppointment,
  updateAppointmentStatus,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');


router.get('/my', protect, getMyAppointments);


router.post('/', protect, authorizeRoles('patient'), bookAppointment);


router.patch('/:id', protect, updateAppointmentStatus);


router.get('/', protect, authorizeRoles('admin'), getAppointments);
router.delete('/:id', protect, authorizeRoles('admin'), deleteAppointment);

module.exports = router;