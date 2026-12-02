import express from "express";
import multer from "multer";
import CoachingLead from "../models/CoachingLead.js";
import coachingAuthMiddleware from "../middleware/coachingAuthMiddleware.js";
import { parseCsv, csvRowsToObjects } from "../utils/csvParser.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Every route below is protected — a coaching center can only ever read or
// write leads where coachingCenter === req.coachingCenter._id. That id comes
// from the verified JWT (coachingAuthMiddleware), never from the request
// body/query, so one coaching center can never see or touch another's data —
// same isolation model as the WhatsApp-style "only your own chats" the
// client asked for.
router.use(coachingAuthMiddleware);

// GET /api/coaching/leads  — list own students, newest first
router.get("/leads", async (req, res) => {
  try {
    const { search, callStatus } = req.query;
    const filter = { coachingCenter: req.coachingCenter._id };

    if (callStatus) filter.callStatus = callStatus;
    if (search) {
      filter.$or = [
        { studentName: { $regex: search, $options: "i" } },
        { studentPhone: { $regex: search, $options: "i" } },
        { interestedCollege: { $regex: search, $options: "i" } },
      ];
    }

    const leads = await CoachingLead.find(filter).sort({ createdAt: -1 });
    res.json({ leads });
  } catch (error) {
    console.error("List leads error:", error);
    res.status(500).json({ message: "Server error while fetching students" });
  }
});

// GET /api/coaching/leads/:id — single student, own only
router.get("/leads/:id", async (req, res) => {
  try {
    const lead = await CoachingLead.findOne({
      _id: req.params.id,
      coachingCenter: req.coachingCenter._id,
    });
    if (!lead) return res.status(404).json({ message: "Student not found" });
    res.json({ lead });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/coaching/leads — add one student
router.post("/leads", async (req, res) => {
  try {
    const { studentName, studentPhone, studentEmail, city, highestQualification, interestedCollege, interestedCourse, coachingCenterNotes } = req.body;

    if (!studentName || !studentPhone) {
      return res.status(400).json({ message: "Student name and phone are required" });
    }

    const lead = await CoachingLead.create({
      coachingCenter: req.coachingCenter._id,
      studentName,
      studentPhone,
      studentEmail,
      city,
      highestQualification,
      interestedCollege,
      interestedCourse,
      coachingCenterNotes,
    });

    res.status(201).json({ success: true, lead });
  } catch (error) {
    console.error("Add lead error:", error);
    res.status(500).json({ message: "Server error while adding student" });
  }
});

// POST /api/coaching/leads/bulk — CSV upload
// Expected header row (case/spacing insensitive): Student Name, Student Phone,
// Student Email, City, Highest Qualification, Interested College, Interested Course, Notes
router.post("/leads/bulk", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const text = req.file.buffer.toString("utf-8");
    const rows = parseCsv(text);
    const objects = csvRowsToObjects(rows);

    if (objects.length === 0) {
      return res.status(400).json({ message: "CSV file is empty or unreadable" });
    }

    const toInsert = [];
    const skipped = [];

    objects.forEach((row, idx) => {
      const studentName = row["studentname"] || row["name"] || "";
      const studentPhone = row["studentphone"] || row["phone"] || row["mobile"] || "";

      if (!studentName || !studentPhone) {
        skipped.push({ row: idx + 2, reason: "Missing student name or phone" });
        return;
      }

      toInsert.push({
        coachingCenter: req.coachingCenter._id,
        studentName,
        studentPhone,
        studentEmail: row["studentemail"] || row["email"] || "",
        city: row["city"] || "",
        highestQualification: row["highestqualification"] || row["qualification"] || "",
        interestedCollege: row["interestedcollege"] || row["college"] || "",
        interestedCourse: row["interestedcourse"] || row["course"] || row["subject"] || "",
        coachingCenterNotes: row["notes"] || row["remarks"] || "",
      });
    });

    const inserted = toInsert.length > 0 ? await CoachingLead.insertMany(toInsert) : [];

    res.json({
      success: true,
      insertedCount: inserted.length,
      skippedCount: skipped.length,
      skipped,
    });
  } catch (error) {
    console.error("Bulk upload error:", error);
    res.status(500).json({ message: "Server error while processing CSV" });
  }
});

// GET /api/coaching/dashboard-stats — counts for the coaching center's own dashboard
router.get("/dashboard-stats", async (req, res) => {
  try {
    const filter = { coachingCenter: req.coachingCenter._id };
    const [total, admitted, pendingCommission, approvedOrPaid] = await Promise.all([
      CoachingLead.countDocuments(filter),
      CoachingLead.countDocuments({ ...filter, isAdmitted: true }),
      CoachingLead.countDocuments({ ...filter, commissionStatus: "Pending" }),
      CoachingLead.aggregate([
        { $match: { ...filter, commissionStatus: { $in: ["Approved", "Paid"] } } },
        { $group: { _id: null, total: { $sum: "$commissionAmount" } } },
      ]),
    ]);

    res.json({
      totalStudents: total,
      totalAdmitted: admitted,
      pendingCommissionCount: pendingCommission,
      totalCommissionEarned: approvedOrPaid[0]?.total || 0,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
