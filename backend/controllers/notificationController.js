import Notification from '../models/Notification.js';

/**
 * @route   GET /api/notifications
 * @desc    List notifications for current user (student)
 */
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: { notifications },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch notifications.',
    });
  }
};

/**
 * @route   PATCH /api/notifications/:id/read
 * @desc    Mark notification as read
 */
export const markAsRead = async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    res.status(200).json({ success: true, data: { notification: notif } });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update notification.',
    });
  }
};

/**
 * @route   PATCH /api/notifications/read-all
 * @desc    Mark all notifications as read
 */
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id }, { read: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update notifications.',
    });
  }
};
