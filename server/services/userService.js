const User = require('../models/User');
const Connection = require('../models/Connection');
const AppError = require('../utils/AppError');

exports.getUserProfile = async (id) => {
  const user = await User.findById(id).select('-password');
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

exports.updateUserProfile = async (userId, updateData) => {
  // Prevent updating password through this route
  if (updateData.password) {
    throw new AppError('This route is not for password updates.', 400);
  }

  // Find user and update
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  ).select('-password');

  if (!updatedUser) {
    throw new AppError('User not found', 404);
  }

  return updatedUser;
};

exports.searchUsers = async (currentUserId, queryParams) => {
  const { q, college, company, city, skill, interest, page = 1, limit = 10 } = queryParams;
  const skip = (page - 1) * limit;

  const query = { _id: { $ne: currentUserId } }; // Exclude current user

  if (q) {
    query.$text = { $search: q };
  }
  if (college) {
    query.college = { $regex: college, $options: 'i' };
  }
  if (company) {
    query.company = { $regex: company, $options: 'i' };
  }
  if (city) {
    query.city = { $regex: city, $options: 'i' };
  }
  if (skill) {
    query.skills = { $regex: skill, $options: 'i' };
  }
  if (interest) {
    query.interests = { $regex: interest, $options: 'i' };
  }

  const results = await User.find(query)
    .select('-password')
    .skip(Number(skip))
    .limit(Number(limit));

  const totalResults = await User.countDocuments(query);

  return {
    results,
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};

exports.getMutualStats = async (currentUserId, targetUserId) => {
  const currentUser = await User.findById(currentUserId);
  const targetUser = await User.findById(targetUserId);

  if (!currentUser || !targetUser) {
    throw new AppError('User not found', 404);
  }

  // Get common skills
  const commonSkills = currentUser.skills.filter(s => targetUser.skills.includes(s));
  
  // Get common interests
  const commonInterests = currentUser.interests.filter(i => targetUser.interests.includes(i));

  // Get mutual connections
  const currentUserConnections = await Connection.find({
    $or: [
      { sender: currentUserId, status: 'accepted' },
      { receiver: currentUserId, status: 'accepted' }
    ]
  }).populate('sender receiver', 'name profileImage');

  const targetUserConnections = await Connection.find({
    $or: [
      { sender: targetUserId, status: 'accepted' },
      { receiver: targetUserId, status: 'accepted' }
    ]
  });

  const currentUserConnIds = currentUserConnections.map(conn => 
    conn.sender._id.toString() === currentUserId.toString() ? conn.receiver._id.toString() : conn.sender._id.toString()
  );

  const targetUserConnIds = targetUserConnections.map(conn => 
    conn.sender.toString() === targetUserId.toString() ? conn.receiver.toString() : conn.sender.toString()
  );

  const mutualConnIds = currentUserConnIds.filter(id => targetUserConnIds.includes(id));
  
  // Find the actual user objects for mutual connections
  const mutualConnectionsData = mutualConnIds.map(id => {
    // Find the connection object from currentUserConnections
    const conn = currentUserConnections.find(c => 
      c.sender._id.toString() === id || c.receiver._id.toString() === id
    );
    const user = conn.sender._id.toString() === id ? conn.sender : conn.receiver;
    return {
      _id: user._id,
      name: user.name,
      profileImage: user.profileImage
    };
  });

  return {
    mutualConnections: {
      count: mutualConnIds.length,
      users: mutualConnectionsData
    },
    commonSkills: {
      count: commonSkills.length,
      items: commonSkills
    },
    commonInterests: {
      count: commonInterests.length,
      items: commonInterests
    }
  };
};

