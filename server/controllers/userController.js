const userService = require('../services/userService');
const catchAsync = require('../utils/catchAsync');

exports.getUserProfile = catchAsync(async (req, res, next) => {
  const user = await userService.getUserProfile(req.params.id);
  
  res.status(200).json({
    success: true,
    data: {
      user
    }
  });
});

exports.updateUserProfile = catchAsync(async (req, res, next) => {
  // We use req.user.id from the protect middleware
  const updatedUser = await userService.updateUserProfile(req.user._id, req.body);
  
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: updatedUser
    }
  });
});

exports.searchUsers = catchAsync(async (req, res, next) => {
  const result = await userService.searchUsers(req.user._id, req.query);
  
  res.status(200).json({
    success: true,
    data: result
  });
});

exports.getMutualStats = catchAsync(async (req, res, next) => {
  const result = await userService.getMutualStats(req.user._id, req.params.id);
  
  res.status(200).json({
    success: true,
    data: result
  });
});

