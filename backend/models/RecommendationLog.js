import mongoose from "mongoose";

// Tracks what colleges were recommended to whom, and whether the student
// acted on it (clicked/applied).
const recommendationLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: "College", required: true },
    score: { type: Number, required: true },
    reasons: [{ type: String }],
    wasClicked: { type: Boolean, default: false },
    wasApplied: { type: Boolean, default: false },
    shownAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

recommendationLogSchema.index({ userId: 1, collegeId: 1 });
recommendationLogSchema.index({ shownAt: -1 });

const RecommendationLog = mongoose.model("RecommendationLog", recommendationLogSchema);

export default RecommendationLog;