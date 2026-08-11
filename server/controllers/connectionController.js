const connectionService = require('../services/connectionService');
const bfsService = require('../services/bfsService');
const catchAsync = require('../utils/catchAsync');

exports.sendRequest = catchAsync(async (req, res, next) => {
  const connection = await connectionService.sendRequest(req.user._id, req.params.userId);
  
  res.status(201).json({
    success: true,
    message: 'Connection request sent',
    data: { connection }
  });
});

exports.acceptRequest = catchAsync(async (req, res, next) => {
  const connection = await connectionService.acceptRequest(req.user._id, req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Connection request accepted',
    data: { connection }
  });
});

exports.rejectRequest = catchAsync(async (req, res, next) => {
  const connection = await connectionService.rejectRequest(req.user._id, req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Connection request rejected',
    data: { connection }
  });
});

exports.removeConnection = catchAsync(async (req, res, next) => {
  await connectionService.removeConnection(req.user._id, req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Connection removed successfully',
    data: null
  });
});

exports.getConnections = catchAsync(async (req, res, next) => {
  const { page, limit } = req.query;
  const connections = await connectionService.getConnections(req.user._id, page, limit);
  
  res.status(200).json({
    success: true,
    data: connections
  });
});

exports.getReceivedRequests = catchAsync(async (req, res, next) => {
  const { page, limit } = req.query;
  const requests = await connectionService.getReceivedRequests(req.user._id, page, limit);
  
  res.status(200).json({
    success: true,
    data: requests
  });
});

exports.getSentRequests = catchAsync(async (req, res, next) => {
  const { page, limit } = req.query;
  const requests = await connectionService.getSentRequests(req.user._id, page, limit);
  
  res.status(200).json({
    success: true,
    data: requests
  });
});

exports.getConnectionDistance = catchAsync(async (req, res, next) => {
  const result = await bfsService.getConnectionDistance(req.user._id, req.params.userId);
  
  res.status(200).json({
    success: true,
    data: result
  });
});
