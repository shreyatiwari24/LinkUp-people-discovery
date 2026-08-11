const User = require('../models/User');
const Connection = require('../models/Connection');
const RecommendationPreference = require('../models/RecommendationPreference');
const { WEIGHTS, MAX_SCORE } = require('../config/recommendationWeights');

// Helper to get user's active connections (accepted only)
const getUserConnections = async (userId) => {
  const connections = await Connection.find({
    $or: [
      { sender: userId, status: 'accepted' },
      { receiver: userId, status: 'accepted' }
    ]
  });

  return connections.map(conn => 
    conn.sender.toString() === userId.toString() ? conn.receiver.toString() : conn.sender.toString()
  );
};

// Helper to get pending requests (so we don't recommend them)
const getPendingRequests = async (userId) => {
  const connections = await Connection.find({
    $or: [
      { sender: userId, status: 'pending' },
      { receiver: userId, status: 'pending' }
    ]
  });

  return connections.map(conn => 
    conn.sender.toString() === userId.toString() ? conn.receiver.toString() : conn.sender.toString()
  );
};

// Helper to calculate score between two users
const calculateScore = (currentUser, candidateUser, currentUserConnections, candidateConnections) => {
  let score = 0;
  const matchDetails = [];

  // 1. Mutual Connections
  const mutualConnections = currentUserConnections.filter(c => candidateConnections.includes(c));
  if (mutualConnections.length > 0) {
    // Add up to MAX weight for mutual connections (e.g. 10 points per mutual connection up to 30)
    const mutualScore = Math.min(mutualConnections.length * 10, WEIGHTS.MUTUAL_CONNECTIONS);
    score += mutualScore;
    matchDetails.push({ factor: 'Mutual Connections', value: mutualConnections.length, score: mutualScore });
  }

  // 2. Common Skills
  const commonSkills = currentUser.skills.filter(s => candidateUser.skills.includes(s));
  if (commonSkills.length > 0) {
    const skillScore = Math.min(commonSkills.length * 5, WEIGHTS.COMMON_SKILLS);
    score += skillScore;
    matchDetails.push({ factor: 'Common Skills', value: commonSkills, score: skillScore });
  }

  // 3. Common Interests
  const commonInterests = currentUser.interests.filter(i => candidateUser.interests.includes(i));
  if (commonInterests.length > 0) {
    const interestScore = Math.min(commonInterests.length * 5, WEIGHTS.COMMON_INTERESTS);
    score += interestScore;
    matchDetails.push({ factor: 'Common Interests', value: commonInterests, score: interestScore });
  }

  // 4. Same College
  if (currentUser.college && candidateUser.college && currentUser.college.toLowerCase() === candidateUser.college.toLowerCase()) {
    score += WEIGHTS.SAME_COLLEGE;
    matchDetails.push({ factor: 'Same College', value: currentUser.college, score: WEIGHTS.SAME_COLLEGE });
  }

  // 5. Same Company
  if (currentUser.company && candidateUser.company && currentUser.company.toLowerCase() === candidateUser.company.toLowerCase()) {
    score += WEIGHTS.SAME_COMPANY;
    matchDetails.push({ factor: 'Same Company', value: currentUser.company, score: WEIGHTS.SAME_COMPANY });
  }

  // 6. Same City
  if (currentUser.city && candidateUser.city && currentUser.city.toLowerCase() === candidateUser.city.toLowerCase()) {
    score += WEIGHTS.SAME_CITY;
    matchDetails.push({ factor: 'Same City', value: currentUser.city, score: WEIGHTS.SAME_CITY });
  }

  const matchPercentage = Math.round((score / MAX_SCORE) * 100);

  return {
    score,
    matchPercentage,
    matchDetails
  };
};

exports.getRecommendations = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  // Get current user details
  const currentUser = await User.findById(userId);
  if (!currentUser) throw new Error('User not found');

  // Get current user connections, pending requests, and not interested preferences
  const [currentUserConnections, pendingRequests, notInterestedPrefs] = await Promise.all([
    getUserConnections(userId),
    getPendingRequests(userId),
    RecommendationPreference.find({ user: userId, type: 'not_interested' }).select('targetUser')
  ]);

  const excludedUsers = [
    userId.toString(),
    ...currentUserConnections,
    ...pendingRequests,
    ...notInterestedPrefs.map(pref => pref.targetUser.toString())
  ];

  // Fetch all other users
  const candidates = await User.find({ _id: { $nin: excludedUsers } }).select('-password');

  // We need to fetch connections for each candidate to calculate mutual connections
  // In a real large scale app, this would be heavily optimized or cached (e.g. graph DB)
  // For this student project, we will fetch them concurrently for the candidates
  const recommendations = [];

  for (const candidate of candidates) {
    const candidateConnections = await getUserConnections(candidate._id);
    const { score, matchPercentage, matchDetails } = calculateScore(
      currentUser, 
      candidate, 
      currentUserConnections, 
      candidateConnections
    );

    // Only include if score > 0
    if (score > 0) {
      recommendations.push({
        user: candidate,
        score,
        matchPercentage,
        matchDetails
      });
    }
  }

  // Sort by score descending
  recommendations.sort((a, b) => b.score - a.score);

  const totalResults = recommendations.length;
  const paginatedResults = recommendations.slice(skip, skip + Number(limit));

  return {
    results: paginatedResults,
    currentPage: Number(page),
    totalPages: Math.ceil(totalResults / limit),
    totalResults
  };
};

exports.markNotInterested = async (userId, targetUserId) => {
  await RecommendationPreference.findOneAndUpdate(
    { user: userId, targetUser: targetUserId },
    { type: 'not_interested' },
    { upsert: true, new: true }
  );
  return null;
};

exports.resetNotInterested = async (userId, targetUserId) => {
  await RecommendationPreference.findOneAndDelete({ 
    user: userId, 
    targetUser: targetUserId,
    type: 'not_interested'
  });
  return null;
};

exports.resetAllNotInterested = async (userId) => {
  const result = await RecommendationPreference.deleteMany({ 
    user: userId, 
    type: 'not_interested' 
  });
  return result.deletedCount;
};
