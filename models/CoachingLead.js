import mongoose from "mongoose";

// One row = one student that a coaching center has uploaded, wanting
// admission help. This is DELIBERATELY a separate collection from the
// existing "Student" model (which is for people who filled the website's own
// application form) — coaching-center leads have a different lifecycle
// (telecalling → admission → commission) and mixing the two would risk
// breaking the existing admissions flow.
const coachingLeadSchema = new mongoose.Schema(
  {
    // The single most important field for data isolation. Every query in
    // coachingLeadRoutes.js filters by this, taken from the logged-in
    // coaching center's own JWT — never from client input.
    coachingCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CoachingCenter",
      required: true,
      index: true,
    },

    // Student details, as entered by the coaching center
    studentName: { type: String, required: true, trim: true },
    studentPhone: { type: String, required: true, trim: true },
    studentEmail: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    highestQualification: { type: String, trim: true, default: "" },

    // What the student wants
    interestedCollege: { type: String, trim: true, default: "" },
    interestedCourse: { type: String, trim: true, default: "" }, // "subject"/course they want to take admission in

    coachingCenterNotes: { type: String, default: "" }, // notes from the coaching center about this student

    // ---- Telecalling / College Forms internal workflow (admin-only fields) ----
    callStatus: {
      type: String,
      enum: [
        "New",
        "Attempted Call",
        "Contacted",
        "Interested",
        "Not Interested",
        "Follow-up Scheduled",
        "Admitted",
        "Closed - Lost",
      ],
      default: "New",
    },
    telecallerRemarks: { type: String, default: "" },
    followUpDate: { type: Date, default: null },

    // Set once admission actually happens
    isAdmitted: { type: Boolean, default: false },
    admittedCollege: { type: String, trim: true, default: "" },
    admissionDate: { type: Date, default: null },

    // Commission — set by College Forms admin, visible to the coaching
    // center in their own CRM once it's set. The coaching center can never
    // set or edit this themselves (route-level enforcement).
    commissionAmount: { type: Number, default: 0 },
    commissionStatus: {
      type: String,
      enum: ["Not Applicable", "Pending", "Approved", "Paid"],
      default: "Not Applicable",
    },
    commissionNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

coachingLeadSchema.index({ coachingCenter: 1, createdAt: -1 });
coachingLeadSchema.index({ studentPhone: 1 });

const CoachingLead = mongoose.model("CoachingLead", coachingLeadSchema);

export default CoachingLead;
