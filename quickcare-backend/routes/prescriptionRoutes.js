
const express = require('express');
const router = express.Router();
const {
  getPrescriptions,
  getMyPrescriptions,
  addPrescription,
  requestPrescriptionRenewal,
  updatePrescriptionStatus,
  deletePrescription,
} = require('../controllers/prescriptionController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');


router.get('/my', protect, getMyPrescriptions);


router.patch('/renew/:id', protect, authorizeRoles('patient'), requestPrescriptionRenewal);


router.patch('/:id', protect, authorizeRoles('doctor', 'admin'), updatePrescriptionStatus);


router.post('/', protect, authorizeRoles('doctor', 'admin'), addPrescription);


router.get('/', protect, authorizeRoles('admin'), getPrescriptions);
router.delete('/:id', protect, authorizeRoles('admin'), deletePrescription);

module.exports = router;