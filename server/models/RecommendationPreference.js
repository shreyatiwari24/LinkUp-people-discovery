const mongoose = require('mongoose');

const recommendationPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['not_interested'],
      default: 'not_interested',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
recommendationPreferenceSchema.index({ user: 1, targetUser: 1 }, { unique: true });

const RecommendationPreference = mongoose.model('RecommendationPreference', recommendationPreferenceSchema);

module.exports = RecommendationPreference;
