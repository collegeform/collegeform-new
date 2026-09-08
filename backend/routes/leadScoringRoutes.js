import express from "express";
import adminMiddleware from "../middleware/adminMiddleware.js";
import {
  getLeadScore,
  getScoredLeads,
  recomputeAllLeadScores,
  getLeadScoreSummary,
} from "../controllers/leadScoringController.js";

const router = express.Router();

// All lead-scoring endpoints are internal/counsellor-facing tools, not
// anything a student should ever call — same protection level as the
// existing coaching-leads admin routes.
router.use(adminMiddleware);

// GET /api/leads/scored?tier=Hot&page=1&limit=25
router.get("/scored", getScoredLeads);

// GET /api/leads/dashboard-summary
router.get("/dashboard-summary", getLeadScoreSummary);

// GET /api/leads/score/:userId — compute/refresh one lead's score on demand
router.get("/score/:userId", getLeadScore);

// POST /api/leads/recompute — recompute scores for every user (nightly job or manual trigger)
router.post("/recompute", recomputeAllLeadScores);

export default router;
