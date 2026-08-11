const recommendationService = require('../services/recommendationService');
const catchAsync = require('../utils/catchAsync');

exports.getRecommendations = catchAsync(async (req, res, next) => {
  const { page, limit } = req.query;
  const recommendations = await recommendationService.getRecommendations(req.user._id, page, limit);
  
  res.status(200).json({
    success: true,
    data: recommendations
  });
});

exports.markNotInterested = catchAsync(async (req, res, next) => {
  await recommendationService.markNotInterested(req.user._id, req.params.userId);
  
  res.status(200).json({
    success: true,
    message: 'User marked as not interested',
    data: null
  });
});

exports.resetNotInterested = catchAsync(async (req, res, next) => {
  await recommendationService.resetNotInterested(req.user._id, req.params.userId);
  
  res.status(200).json({
    success: true,
    message: 'User preference reset successfully',
    data: null
  });
});

exports.resetAllNotInterested = catchAsync(async (req, res, next) => {
  const deletedCount = await recommendationService.resetAllNotInterested(req.user._id);
  
  res.status(200).json({
    success: true,
    message: `${deletedCount} preferences reset successfully`,
    data: { deletedCount }
  });
});
