// models/Callback.js
import mongoose from "mongoose";

const callbackSchema = new mongoose.Schema({
  name: {
    type: String,
    required: false, // Changed to false
    trim: true,
    default: null
  },
  mobile: {
    type: String,
    required: false, // Changed to false
    trim: true,
    default: null
  },
  email: {
    type: String,
    required: false, // Changed to false
    trim: true,
    lowercase: true,
    default: null
  },
  course: {
    type: String,
    required: false, // Changed to false
    trim: true,
    default: null
  },
  collegeName: {
    type: String,
    required: false, // Changed to false
    trim: true,
    default: null
  },
  collegeId: {
    type: String,
    required: false, // Changed to false
    default: null
  },
  status: {
    type: String,
    enum: ["pending", "contacted", "completed"],
    default: "pending"
  }
}, {
  timestamps: true
});

const Callback = mongoose.model("Callback", callbackSchema);

export default Callback;