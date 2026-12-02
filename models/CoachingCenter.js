import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// A "CoachingCenter" is one partner account (coaching institute). College Forms
// admin creates one of these for every coaching center that partners with us.
// Each coaching center logs in with its own username/password and can ONLY
// ever see its own students (enforced in coachingAuthMiddleware.js + every
// route in coachingLeadRoutes.js, never trust a coachingCenterId sent by the
// client — it always comes from the verified JWT).
const coachingCenterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    // Login username — admin sets this when creating the account (usually
    // derived from the coaching center's name). Must be unique across ALL
    // coaching centers, however many there are.
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true, // stored hashed, see pre('save') below
    },
    // Forces the "set a new password" screen the very first time this
    // coaching center logs in with the temporary password the admin gave them.
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
    // Admin can deactivate a partner without deleting their data/history.
    isActive: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

coachingCenterSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

coachingCenterSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const CoachingCenter = mongoose.model("CoachingCenter", coachingCenterSchema);

export default CoachingCenter;
