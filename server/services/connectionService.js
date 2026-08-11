const Connection = require('../models/Connection');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');

exports.sendRequest = async (senderId, receiverId) => {
  if (senderId.toString() === receiverId.toString()) {
    throw new AppError('Cannot connect to yourself', 400);
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    throw new AppError('User not found', 404);
  }

  // Check if connection already exists in either direction
  const existingConnection = await Connection.findOne({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId }
    ]
  });

  if (existingConnection) {
    if (existingConnection.status === 'accepted') {
      throw new AppError('Already connected', 400);
    }
    throw new AppError('Connection request already exists', 400);
  }

  const newConnection = await Connection.create({
    sender: senderId,
    receiver: receiverId,
    status: 'pending'
  });

  // Create Notification
  await notificationService.createNotification(
    receiverId,
    senderId,
    'connection_request',
    'sent you a connection request.'
  );

  return newConnection;
};

exports.acceptRequest = async (userId, connectionId) => {
  const connection = await Connection.findById(connectionId);
  
  if (!connection) {
    throw new AppError('Connection not found', 404);
  }

  if (connection.receiver.toString() !== userId.toString()) {
    throw new AppError('Not authorized to accept this request', 403);
  }

  if (connection.status !== 'pending') {
    throw new AppError('Request is not pending', 400);
  }

  connection.status = 'accepted';
  await connection.save();

  // Create Notification
  await notificationService.createNotification(
    connection.sender,
    userId,
    'connection_accepted',
    'accepted your connection request.'
  );

  return connection;
};

exports.rejectRequest = async (userId, connectionId) => {
  const connection = await Connection.findById(connectionId);
  
  if (!connection) {
    throw new AppError('Connection not found', 404);
  }

  if (connection.receiver.toString() !== userId.toString()) {
    throw new AppError('Not authorized to reject this request', 403);
  }

  if (connection.status !== 'pending') {
    throw new AppError('Request is not pending', 400);
  }

  connection.status = 'rejected';
  await connection.save();

  return connection;
};

exports.removeConnection = async (userId, connectionId) => {
  const connection = await Connection.findById(connectionId);
  
  if (!connection) {
    throw new AppError('Connection not found', 404);
  }

  // Can be removed by either sender or receiver
  if (connection.sender.toString() !== userId.toString() && connection.receiver.toString() !== userId.toString()) {
    throw new AppError('Not authorized to remove this connection', 403);
  }

  await Connection.findByIdAndDelete(connectionId);
  return null;
};

exports.getConnections = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  // Find connections where user is either sender or receiver and status is accepted
  const query = {
    $or: [
      { sender: userId, status: 'accepted' },
      { receiver: userId, status: 'accepted' }
    ]
  };

  const connections = await Connection.find(query)
    .populate('sender', 'name profileImage college company city')
    .populate('receiver', 'name profileImage college company city')
    .sort('-updatedAt')
    .skip(skip)
    .limit(Number(limit));

  const totalResults = await Connection.countDocuments(query);

  // Map to just return the "other" user
  const mappedConnections = connections.map(conn => {
    const isSender = conn.sender._id.toString() === userId.toString();
    const user = isSender ? conn.receiver : conn.sender;
    return {
      _id: conn._id,
      user,
      connectedAt: conn.updatedAt
    };
  });

  return {
    results: mappedConnections,
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};

exports.getReceivedRequests = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const query = { receiver: userId, status: 'pending' };
  
  const requests = await Connection.find(query)
    .populate('sender', 'name profileImage college company city')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  const totalResults = await Connection.countDocuments(query);

  return {
    results: requests.map(req => ({
      _id: req._id,
      user: req.sender,
      createdAt: req.createdAt
    })),
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};

exports.getSentRequests = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const query = { sender: userId, status: 'pending' };
  
  const requests = await Connection.find(query)
    .populate('receiver', 'name profileImage college company city')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  const totalResults = await Connection.countDocuments(query);

  return {
    results: requests.map(req => ({
      _id: req._id,
      user: req.receiver,
      createdAt: req.createdAt
    })),
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};
