// models/CollegeOffer.js
import mongoose from "mongoose";

const collegeOfferSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: "College", required: true, index: true },
    title: { type: String, required: true, trim: true },        // e.g. "Early Bird Admission Offer"
    discountText: { type: String, required: true, trim: true }, // e.g. "20% OFF on first-year fees"
    discountPercent: { type: Number, default: 0 },
    details: { type: String, trim: true, default: "" },
    validTill: { type: Date, default: null },                   // null = no expiry
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("CollegeOffer", collegeOfferSchema);