module.exports = {
  WEIGHTS: {
    MUTUAL_CONNECTIONS: 30, // High weight for network overlap
    COMMON_SKILLS: 25,      // Professional overlap
    COMMON_INTERESTS: 20,   // Personal overlap
    SAME_COLLEGE: 15,       // Academic background
    SAME_COMPANY: 10,       // Professional background
    SAME_CITY: 5            // Location proximity
  },
  MAX_SCORE: 105 // Sum of all weights
};
