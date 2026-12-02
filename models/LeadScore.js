import mongoose from "mongoose";

const leadScoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  tier: {
    type: String,
    enum: ["Hot", "Warm", "Cold"],
    required: true
  },
  factors: [{
    type: String
  }],
  // Raw numbers the score was built from — kept so the score is explainable
  // and so we can retune the weights later without recomputing from scratch.
  breakdown: {
    applicationScore: { type: Number, default: 0 },
    cartScore: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 0 },
    recencyScore: { type: Number, default: 0 },
    profileCompletenessScore: { type: Number, default: 0 }
  },
  computedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

leadScoreSchema.index({ score: -1 });
leadScoreSchema.index({ tier: 1, score: -1 });

const LeadScore = mongoose.model("LeadScore", leadScoreSchema);

export default LeadScore;
