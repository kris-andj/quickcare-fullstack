
const express = require('express');
const router = express.Router();
const { getNotifications, addNotification, deleteNotification } = require('../controllers/notificationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');


router.get('/', getNotifications);


router.post('/', protect, authorizeRoles('admin'), addNotification);
router.delete('/:id', protect, authorizeRoles('admin'), deleteNotification);

module.exports = router;