
const express = require('express');
const router = express.Router();
const { getClinics, addClinic, updateClinic, deleteClinic } = require('../controllers/clinicController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');


router.get('/', getClinics);


router.post('/', protect, authorizeRoles('admin'), addClinic);
router.put('/:id', protect, authorizeRoles('admin'), updateClinic);
router.delete('/:id', protect, authorizeRoles('admin'), deleteClinic);

module.exports = router;