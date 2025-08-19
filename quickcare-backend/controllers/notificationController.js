
const Notification = require('../models/Notification');

// @desc    Get all notifications
// @route   GET /api/notifications
// @access  Public (or restricted to authenticated users)
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({});
    res.status(200).json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju obaveštenja.' });
  }
};

// @desc    Add a new notification
// @route   POST /api/notifications
// @access  Admin only
const addNotification = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Molimo unesite poruku obaveštenja.' });
    }
    const notification = await Notification.create({ message });
    res.status(201).json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dodavanju obaveštenja.' });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Admin only
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Obaveštenje nije pronađeno.' });
    }
    res.status(200).json({ message: 'Obaveštenje uspešno obrisano.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri brisanju obaveštenja.' });
  }
};

module.exports = {
  getNotifications,
  addNotification,
  deleteNotification,
};