import mongoose from "mongoose";
import College from "../models/College.js";
import User from "../models/User.js";
import SearchHistory from "../models/SearchHistory.js";
import RecommendationLog from "../models/RecommendationLog.js";

/**
 * Recommendation Engine v1.2
 *
 * v1.1 fixed the "every college gets the same score" bug (college.courses is
 * an array of plain strings). v1.2 fixes two more real problems:
 *
 *  1. SearchHistory.filters has NO `feeRange` field, so the old code always got
 *     `null` and feeFit was a constant 0.5 for every college (fake signal again).
 *     The fee range is now inferred from the colleges the student actually viewed.
 *  2. Fee units were mixed: College.minFees/maxFees are in LAKHS while
 *     coursePricing.*Fees are in RUPEES. Everything is normalised to lakhs now.
 *
 * Also: invalid userId / collegeId now returns 400 instead of a 500 CastError.
 *
 * Weights (sum to 1.0): course 0.35, city 0.20, fee 0.20, engagement 0.15, placement 0.10
 */

const WEIGHTS = {
  courseMatch: 0.35,
  cityMatch: 0.2,
  feeFit: 0.2,
  engagement: 0.15,
  placementQuality: 0.1,
};

function normalizeText(value) {
  return (value || "").toString().trim().toLowerCase();
}

// Anything above 1000 is certainly rupees (no college costs 1000 lakh = 10 crore).
function toLakhs(value) {
  if (typeof value !== "number" || !isFinite(value) || value <= 0) return null;
  return value > 1000 ? value / 100000 : value;
}

function scoreCourseMatch(college, preferredCourse) {
  const preferred = normalizeText(preferredCourse);
  if (!preferred) return 0;
  const courseNames = (college.courses || [])
    .map((c) => normalizeText(typeof c === "string" ? c : c?.courseName || c?.name))
    .filter((name) => name.length > 0);
  if (courseNames.some((name) => name === preferred)) return 1;
  const partial = courseNames.some((name) => name.includes(preferred) || preferred.includes(name));
  return partial ? 0.6 : 0;
}

function scoreCityMatch(college, preferredCities) {
  if (!preferredCities) return 0;
  const collegeLocation = normalizeText(college.location);
  if (!collegeLocation) return 0;
  const cityList = Array.isArray(preferredCities)
    ? preferredCities.map(normalizeText)
    : normalizeText(preferredCities).split(",").map((c) => c.trim());
  return cityList.some((city) => city && collegeLocation.includes(city)) ? 1 : 0;
}

function scoreFeeFit(college, feeRange) {
  if (!feeRange) return 0.5; // no signal -> neutral
  const pricingFees = (college.coursePricing || [])
    .map((c) => toLakhs(c.discountedFees ?? c.originalFees))
    .filter((f) => f !== null);
  const fallback = [college.minFees, college.maxFees].map(toLakhs).filter((f) => f !== null);
  const fees = pricingFees.length > 0 ? pricingFees : fallback;
  if (fees.length === 0) return 0.5;
  const collegeFee = Math.min(...fees);

  const { min, max } = feeRange;
  if (collegeFee >= min && collegeFee <= max) return 1;
  const distance = collegeFee > max ? collegeFee - max : min - collegeFee;
  const reference = collegeFee > max ? max || 1 : min || 1;
  return Math.max(0, 1 - distance / reference);
}

function scoreEngagement(collegeId, viewedMap) {
  return Math.min((viewedMap.get(String(collegeId)) || 0) / 5, 1);
}

function scorePlacementQuality(college, maxAvg) {
  if (!maxAvg || !college.avgPackage) return 0;
  return Math.min(college.avgPackage / maxAvg, 1);
}

// Small tie-breaker bonus (max +0.05), not part of WEIGHTS.
function ratingBonus(college) {
  if (!college.rating) return 0;
  return Math.min(college.rating / 5, 1) * 0.05;
}

export async function buildRecommendationsForUser(userId, limit = 10) {
  const [user, searchHistories, allColleges] = await Promise.all([
    User.findById(userId).lean(),
    SearchHistory.find({ user: userId }).lean(),
    College.find({}).lean(),
  ]);

  if (!user) throw new Error(`User ${userId} not found`);

  const viewedMap = new Map();
  searchHistories.forEach((history) => {
    (history.collegesViewed || []).forEach((c) => {
      const key = String(c.collegeId || c._id);
      viewedMap.set(key, (viewedMap.get(key) || 0) + (c.viewCount || 1));
    });
  });

  // Infer the student's fee range from colleges they viewed (in lakhs).
  const viewedFees = [];
  allColleges.forEach((college) => {
    if (viewedMap.has(String(college._id))) {
      const lo = toLakhs(college.minFees);
      const hi = toLakhs(college.maxFees) ?? lo;
      if (lo !== null) viewedFees.push(lo);
      if (hi !== null) viewedFees.push(hi);
    }
  });
  const feeRange = viewedFees.length
    ? { min: Math.min(...viewedFees), max: Math.max(...viewedFees) }
    : null;

  const maxAvgPackage = Math.max(0, ...allColleges.map((c) => c.avgPackage || 0));
  const preferredCourse = user.coursePreferred;
  const preferredCities = user.citiesPreferred;

  const scored = allColleges.map((college) => {
    const courseMatch = scoreCourseMatch(college, preferredCourse);
    const cityMatch = scoreCityMatch(college, preferredCities);
    const feeFit = scoreFeeFit(college, feeRange);
    const engagement = scoreEngagement(college._id, viewedMap);
    const placementQuality = scorePlacementQuality(college, maxAvgPackage);

    const score =
      courseMatch * WEIGHTS.courseMatch +
      cityMatch * WEIGHTS.cityMatch +
      feeFit * WEIGHTS.feeFit +
      engagement * WEIGHTS.engagement +
      placementQuality * WEIGHTS.placementQuality +
      ratingBonus(college);

    const reasons = [];
    if (courseMatch === 1) reasons.push(`Exact match for your preferred course: ${preferredCourse}`);
    else if (courseMatch >= 0.6) reasons.push(`Offers a course close to: ${preferredCourse}`);
    if (cityMatch === 1) reasons.push("Located in your preferred city");
    if (feeRange && feeFit >= 0.8) reasons.push("Within the fee range you've been browsing");
    if (engagement > 0) reasons.push("You've shown interest in this college before");
    if (placementQuality >= 0.7) reasons.push("Strong placement record");
    if (college.rating >= 4) reasons.push(`Highly rated (${college.rating}/5)`);
    if (reasons.length === 0) reasons.push("Matches general profile criteria");

    return {
      collegeId: college._id,
      name: college.name,
      slug: college.slug,
      location: college.location,
      rating: college.rating,
      score: Math.round(score * 100) / 100,
      reasons,
    };
  });

  const ranked = scored.sort((a, b) => b.score - a.score).slice(0, limit);

  RecommendationLog.insertMany(
    ranked.map((r) => ({ userId, collegeId: r.collegeId, score: r.score, reasons: r.reasons }))
  ).catch((err) => console.error("Failed to log recommendations:", err.message));

  return ranked;
}

export const getRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const recommendations = await buildRecommendationsForUser(userId, limit);
    res.json({ userId, recommendations });
  } catch (error) {
    console.error("getRecommendations error:", error);
    const status = /not found/i.test(error.message) ? 404 : 500;
    res.status(status).json({ message: "Failed to build recommendations", error: error.message });
  }
};

export const getSimilarColleges = async (req, res) => {
  try {
    const { collegeId } = req.params;
    if (!mongoose.isValidObjectId(collegeId)) {
      return res.status(400).json({ message: "Invalid collegeId" });
    }
    const target = await College.findById(collegeId).lean();
    if (!target) return res.status(404).json({ message: "College not found" });

    const names = (list) =>
      (list || []).map((c) => normalizeText(typeof c === "string" ? c : c?.courseName)).filter(Boolean);
    const targetCourses = names(target.courses);
    const targetLocation = normalizeText(target.location);

    const candidates = await College.find({ _id: { $ne: target._id } }).lean();
    const similar = candidates
      .map((college) => {
        const shared = names(college.courses).filter((n) => targetCourses.includes(n)).length;
        const sameCity = normalizeText(college.location) === targetLocation;
        return { college, similarityScore: shared * 2 + (sameCity ? 1 : 0) };
      })
      .filter((c) => c.similarityScore > 0)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, 6)
      .map(({ college }) => ({
        collegeId: college._id,
        name: college.name,
        slug: college.slug,
        location: college.location,
      }));

    res.json({ collegeId, similar });
  } catch (error) {
    console.error("getSimilarColleges error:", error);
    res.status(500).json({ message: "Failed to find similar colleges", error: error.message });
  }
};

export const trackRecommendationClick = async (req, res) => {
  try {
    const { userId, collegeId } = req.body;
    if (!userId || !collegeId) {
      return res.status(400).json({ message: "userId and collegeId are required" });
    }
    if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(collegeId)) {
      return res.status(400).json({ message: "Invalid userId or collegeId" });
    }
    await RecommendationLog.findOneAndUpdate(
      { userId, collegeId },
      { wasClicked: true },
      { sort: { shownAt: -1 } }
    );
    res.json({ message: "Click tracked" });
  } catch (error) {
    console.error("trackRecommendationClick error:", error);
    res.status(500).json({ message: "Failed to track click", error: error.message });
  }
};