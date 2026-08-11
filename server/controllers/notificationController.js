const notificationService = require('../services/notificationService');
const catchAsync = require('../utils/catchAsync');

exports.getNotifications = catchAsync(async (req, res, next) => {
  const { page, limit } = req.query;
  const notifications = await notificationService.getNotifications(req.user._id, page, limit);
  
  res.status(200).json({
    success: true,
    data: notifications
  });
});

exports.markAsRead = catchAsync(async (req, res, next) => {
  const notification = await notificationService.markAsRead(req.user._id, req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: { notification }
  });
});

exports.markAllAsRead = catchAsync(async (req, res, next) => {
  await notificationService.markAllAsRead(req.user._id);
  
  res.status(200).json({
    success: true,
    message: 'All notifications marked as read',
    data: null
  });
});
