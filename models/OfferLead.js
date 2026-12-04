// models/OfferLead.js  -- leads coming from "Apply for this college" on the offers page
import mongoose from "mongoose";

const offerLeadSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: "College", default: null },
    collegeName: { type: String, default: "" },
    offerTitle: { type: String, default: "" },

    name: { type: String, required: true, trim: true },
    studentNumber: { type: String, required: true, trim: true },
    alternateNumber: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },

    currentCourse: { type: String, trim: true, default: "" },
    currentPercentage: { type: String, trim: true, default: "" },
    coursePreferred: { type: String, trim: true, default: "" },
    currentCity: { type: String, trim: true, default: "" },
    cityPreferred: { type: String, trim: true, default: "" },

    budget: { type: String, trim: true, default: "" },
    competitiveExam: { type: String, trim: true, default: "" },
    examScore: { type: String, trim: true, default: "" },

    status: { type: String, enum: ["pending", "contacted", "completed"], default: "pending" },
  },
  { timestamps: true }
);

offerLeadSchema.index({ createdAt: -1 });

export default mongoose.model("OfferLead", offerLeadSchema);