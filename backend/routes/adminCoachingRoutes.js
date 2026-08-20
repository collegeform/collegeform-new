import express from "express";
import crypto from "crypto";
import CoachingCenter from "../models/CoachingCenter.js";
import CoachingLead from "../models/CoachingLead.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Everything here is behind the existing single College Forms admin login —
// no new admin accounts are created, this just adds CRM-related endpoints
// under that same admin.
router.use(adminMiddleware);

function generateUsername(name) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 20);
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${base || "partner"}${suffix}`;
}

function generateTempPassword() {
  // Short, readable temp password e.g. "CF-83Kd2x" — easy to share over
  // phone/WhatsApp, still random enough for a first-login-only password.
  return "CF-" + crypto.randomBytes(4).toString("hex").slice(0, 6);
}

// ---------------- Coaching Center management ----------------

// GET /api/admin/coaching-centers — list all, with a per-center student count
router.get("/coaching-centers", async (req, res) => {
  try {
    const centers = await CoachingCenter.find().select("-password").sort({ createdAt: -1 });

    const counts = await CoachingLead.aggregate([
      { $group: { _id: "$coachingCenter", count: { $sum: 1 }, admitted: { $sum: { $cond: ["$isAdmitted", 1, 0] } } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id.toString()] = { total: c.count, admitted: c.admitted };
    });

    const result = centers.map((c) => ({
      ...c.toObject(),
      studentCount: countMap[c._id.toString()]?.total || 0,
      admittedCount: countMap[c._id.toString()]?.admitted || 0,
    }));

    res.json({ centers: result });
  } catch (error) {
    console.error("List coaching centers error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/admin/coaching-centers — create a new partner.
// No cap on how many can be created — unlimited coaching centers as requested.
// Username/temp-password are auto-generated and returned ONCE in the
// response so the admin can copy them and share with the partner; they are
// never retrievable again after this (password is stored hashed).
router.post("/coaching-centers", async (req, res) => {
  try {
    const { name, contactPerson, phone, email, city, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Coaching center name and phone are required" });
    }

    let username = generateUsername(name);
    // Guarantee uniqueness even if two centers generate the same base username
    while (await CoachingCenter.findOne({ username })) {
      username = generateUsername(name);
    }
    const tempPassword = generateTempPassword();

    const center = await CoachingCenter.create({
      name,
      contactPerson,
      phone,
      email,
      city,
      notes,
      username,
      password: tempPassword, // hashed by the model's pre('save') hook
      mustChangePassword: true,
    });

    res.status(201).json({
      success: true,
      center: {
        id: center._id,
        name: center.name,
        username: center.username,
      },
      // Shown once — admin should copy/share these with the coaching center now.
      loginCredentials: { username, tempPassword },
    });
  } catch (error) {
    console.error("Create coaching center error:", error);
    res.status(500).json({ message: "Server error while creating coaching center" });
  }
});

// PATCH /api/admin/coaching-centers/:id — edit details / activate-deactivate / reset password
router.patch("/coaching-centers/:id", async (req, res) => {
  try {
    const { name, contactPerson, phone, email, city, notes, isActive, resetPassword } = req.body;
    const center = await CoachingCenter.findById(req.params.id);
    if (!center) return res.status(404).json({ message: "Coaching center not found" });

    if (name !== undefined) center.name = name;
    if (contactPerson !== undefined) center.contactPerson = contactPerson;
    if (phone !== undefined) center.phone = phone;
    if (email !== undefined) center.email = email;
    if (city !== undefined) center.city = city;
    if (notes !== undefined) center.notes = notes;
    if (isActive !== undefined) center.isActive = isActive;

    let newTempPassword = null;
    if (resetPassword) {
      newTempPassword = generateTempPassword();
      center.password = newTempPassword;
      center.mustChangePassword = true;
    }

    await center.save();

    res.json({
      success: true,
      center: { id: center._id, name: center.name, username: center.username, isActive: center.isActive },
      ...(newTempPassword ? { loginCredentials: { username: center.username, tempPassword: newTempPassword } } : {}),
    });
  } catch (error) {
    console.error("Update coaching center error:", error);
    res.status(500).json({ message: "Server error while updating coaching center" });
  }
});

// ---------------- Leads across all coaching centers (telecalling view) ----------------

// GET /api/admin/coaching-leads — every student, from every coaching center,
// grouped/filterable by coaching center for the telecalling team.
router.get("/coaching-leads", async (req, res) => {
  try {
    const { coachingCenterId, callStatus, search } = req.query;
    const filter = {};
    if (coachingCenterId) filter.coachingCenter = coachingCenterId;
    if (callStatus) filter.callStatus = callStatus;
    if (search) {
      filter.$or = [
        { studentName: { $regex: search, $options: "i" } },
        { studentPhone: { $regex: search, $options: "i" } },
        { interestedCollege: { $regex: search, $options: "i" } },
      ];
    }

    const leads = await CoachingLead.find(filter)
      .populate("coachingCenter", "name city")
      .sort({ createdAt: -1 });

    res.json({ leads });
  } catch (error) {
    console.error("List all coaching leads error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH /api/admin/coaching-leads/:id — this is THE route the telecalling
// team uses: update call status / remarks / admission outcome, and the
// ONLY place commission gets set. Whatever is set here shows up instantly
// in the coaching center's own CRM view (same document, just filtered by
// coachingCenter when they read it).
router.patch("/coaching-leads/:id", async (req, res) => {
  try {
    const {
      callStatus,
      telecallerRemarks,
      followUpDate,
      isAdmitted,
      admittedCollege,
      admissionDate,
      commissionAmount,
      commissionStatus,
      commissionNotes,
    } = req.body;

    const lead = await CoachingLead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Student not found" });

    if (callStatus !== undefined) lead.callStatus = callStatus;
    if (telecallerRemarks !== undefined) lead.telecallerRemarks = telecallerRemarks;
    if (followUpDate !== undefined) lead.followUpDate = followUpDate;
    if (isAdmitted !== undefined) lead.isAdmitted = isAdmitted;
    if (admittedCollege !== undefined) lead.admittedCollege = admittedCollege;
    if (admissionDate !== undefined) lead.admissionDate = admissionDate;
    if (commissionAmount !== undefined) lead.commissionAmount = commissionAmount;
    if (commissionStatus !== undefined) lead.commissionStatus = commissionStatus;
    if (commissionNotes !== undefined) lead.commissionNotes = commissionNotes;

    await lead.save();
    res.json({ success: true, lead });
  } catch (error) {
    console.error("Update coaching lead error:", error);
    res.status(500).json({ message: "Server error while updating student" });
  }
});

export default router;
