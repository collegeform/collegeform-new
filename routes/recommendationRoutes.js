import express from "express";
import {
  getRecommendations,
  getSimilarColleges,
  trackRecommendationClick,
} from "../controllers/recommendationController.js";

const router = express.Router();

// "/similar/:collegeId" MUST stay above "/:userId", otherwise Express treats
// "similar" as a userId.
router.get("/similar/:collegeId", getSimilarColleges);

// POST /api/recommendations/track-click
router.post("/track-click", trackRecommendationClick);

// GET /api/recommendations/:userId?limit=10
router.get("/:userId", getRecommendations);

export default router;