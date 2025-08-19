
const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateUser, deleteUser, getUserProfile } /*, getApprovedDoctors */ = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');


router.get('/profile', protect, getUserProfile);


router.get('/', protect, authorizeRoles('admin'), getUsers);
router.get('/:id', protect, authorizeRoles('admin'), getUserById);
router.patch('/:id', protect, authorizeRoles('admin'), updateUser);
router.delete('/:id', protect, authorizeRoles('admin'), deleteUser);


module.exports = router;