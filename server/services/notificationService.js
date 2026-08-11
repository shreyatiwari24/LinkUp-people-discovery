const Notification = require('../models/Notification');
const socketHelper = require('../utils/socket');

exports.createNotification = async (recipientId, senderId, type, message) => {
  const notification = await Notification.create({
    recipient: recipientId,
    sender: senderId,
    type,
    message
  });

  // Emit real-time event
  socketHelper.emitToUser(recipientId, 'new-notification', {
    _id: notification._id,
    type,
    message,
    senderId,
    createdAt: notification.createdAt
  });

  return notification;
};

exports.getNotifications = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({ recipient: userId })
    .populate('sender', 'name profileImage')
    .sort('-createdAt')
    .skip(Number(skip))
    .limit(Number(limit));

  const totalResults = await Notification.countDocuments({ recipient: userId });
  const unreadCount = await Notification.countDocuments({ recipient: userId, read: false });

  return {
    results: notifications,
    unreadCount,
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};

exports.markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { read: true },
    { new: true }
  );
  return notification;
};

exports.markAllAsRead = async (userId) => {
  await Notification.updateMany(
    { recipient: userId, read: false },
    { read: true }
  );
  return null;
};
