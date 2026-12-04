// routes/offerRoutes.js
import express from "express";
import mongoose from "mongoose";
import College from "../models/College.js";
import CollegeOffer from "../models/CollegeOffer.js";
import OfferLead from "../models/OfferLead.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

const activeFilter = () => ({
  isActive: true,
  $or: [{ validTill: null }, { validTill: { $gte: new Date() } }],
});

// ───────────── PUBLIC ─────────────

// All colleges that currently have at least one active offer (+ their offers)
router.get("/colleges", async (req, res) => {
  try {
    const offers = await CollegeOffer.find(activeFilter()).sort({ discountPercent: -1, createdAt: -1 }).lean();
    const byCollege = {};
    offers.forEach((o) => {
      const key = String(o.collegeId);
      (byCollege[key] = byCollege[key] || []).push(o);
    });

    const colleges = await College.find({ _id: { $in: Object.keys(byCollege) } })
      .select("name slug location description shortDescription image minFees maxFees courses exams rating avgPackage collegeType")
      .lean();

    const data = colleges
      .map((c) => ({ ...c, offers: byCollege[String(c._id)] || [] }))
      .sort((a, b) => Math.max(...b.offers.map((o) => o.discountPercent || 0)) - Math.max(...a.offers.map((o) => o.discountPercent || 0)));

    res.json({ success: true, count: data.length, data });
  } catch (err) {
    console.error("offers/colleges error:", err);
    res.status(500).json({ success: false, message: "Could not load offers" });
  }
});

// Lead from the apply modal (no login / OTP needed)
router.post("/apply", async (req, res) => {
  try {
    const b = req.body || {};
    const name = (b.name || "").trim();
    const studentNumber = String(b.studentNumber || "").replace(/\D/g, "").slice(-10);
    const email = (b.email || "").trim();

    if (!name) return res.status(400).json({ success: false, message: "Name is required" });
    if (!/^[6-9]\d{9}$/.test(studentNumber))
      return res.status(400).json({ success: false, message: "Enter a valid 10-digit mobile number" });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ success: false, message: "Enter a valid email" });
    if (!(b.coursePreferred || "").trim() || !(b.cityPreferred || "").trim())
      return res.status(400).json({ success: false, message: "Course preferred and city preferred are required" });

    const lead = await OfferLead.create({
      collegeId: mongoose.isValidObjectId(b.collegeId) ? b.collegeId : null,
      collegeName: b.collegeName,
      offerTitle: b.offerTitle,
      name,
      studentNumber,
      alternateNumber: String(b.alternateNumber || "").replace(/\D/g, "").slice(-10),
      email,
      currentCourse: b.currentCourse,
      currentPercentage: b.currentPercentage,
      coursePreferred: b.coursePreferred,
      currentCity: b.currentCity,
      cityPreferred: b.cityPreferred,
      budget: b.budget,
      competitiveExam: b.competitiveExam,
      examScore: b.examScore,
    });

    res.status(201).json({ success: true, message: "Application received", id: lead._id });
  } catch (err) {
    console.error("offers/apply error:", err);
    res.status(500).json({ success: false, message: "Server error while submitting" });
  }
});

// ───────────── ADMIN ─────────────

router.get("/admin/all", adminMiddleware, async (req, res) => {
  try {
    const offers = await CollegeOffer.find().populate("collegeId", "name location").sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: offers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/admin", adminMiddleware, async (req, res) => {
  try {
    const { collegeId, title, discountText, discountPercent, details, validTill, isActive } = req.body;
    if (!mongoose.isValidObjectId(collegeId)) return res.status(400).json({ success: false, message: "Select a college" });
    if (!title || !discountText) return res.status(400).json({ success: false, message: "Title and discount text are required" });
    const offer = await CollegeOffer.create({
      collegeId, title, discountText,
      discountPercent: Number(discountPercent) || 0,
      details, validTill: validTill || null,
      isActive: isActive !== false,
    });
    res.status(201).json({ success: true, data: offer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/admin/:id", adminMiddleware, async (req, res) => {
  try {
    const update = { ...req.body };
    if ("discountPercent" in update) update.discountPercent = Number(update.discountPercent) || 0;
    if ("validTill" in update && !update.validTill) update.validTill = null;
    const offer = await CollegeOffer.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!offer) return res.status(404).json({ success: false, message: "Offer not found" });
    res.json({ success: true, data: offer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/admin/:id", adminMiddleware, async (req, res) => {
  try {
    await CollegeOffer.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/admin/leads", adminMiddleware, async (req, res) => {
  try {
    const leads = await OfferLead.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: leads.length, data: leads });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/admin/leads/:id", adminMiddleware, async (req, res) => {
  try {
    const lead = await OfferLead.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;