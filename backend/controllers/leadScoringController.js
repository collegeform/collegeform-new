import User from "../models/User.js";
import SearchHistory from "../models/SearchHistory.js";
import Cart from "../models/Cart.js";
import Student from "../models/Student.js";
import LeadScore from "../models/LeadScore.js";

/**
 * Lead Scoring v1 — deliberately rule-based, not ML.
 *
 * Why: we don't have labeled outcome data yet to train a model on, and a
 * transparent weighted score is something a counsellor can actually trust
 * and act on immediately. Once this has been running for a few months and
 * we can see which scored leads actually converted, THIS is the point where
 * moving to a trained model becomes worth it — not before.
 *
 * Max score = 100, split as:
 *   - Application submitted   : up to 40 (strongest signal — they took action)
 *   - Cart activity           : up to 20 (added a course = serious intent)
 *   - Engagement (views)      : up to 20 (how much they've been browsing)
 *   - Recency                 : up to 10 (recent activity beats old activity)
 *   - Profile completeness    : up to 10 (filled-in profile = more serious lead)
 */

const PROFILE_FIELDS = [
  "city",
  "course",
  "dob",
  "education",
  "levelOfEducation",
  "coursePreferred",
  "citiesPreferred",
];

function scoreApplications(applicationCount) {
  if (applicationCount <= 0) return 0;
  // 1 application already maxes this out — additional applications don't
  // add more signal about *whether* they're serious, just how many options
  // they're keeping open.
  return 40;
}

function scoreCart(cartItemCount) {
  return Math.min(cartItemCount * 7, 20);
}

function scoreEngagement(totalViewCount) {
  return Math.min(totalViewCount * 2, 20);
}

function scoreRecency(mostRecentActivityDate) {
  if (!mostRecentActivityDate) return 0;
  const daysSince = (Date.now() - new Date(mostRecentActivityDate).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSince <= 1) return 10;
  if (daysSince <= 3) return 8;
  if (daysSince <= 7) return 5;
  if (daysSince <= 14) return 2;
  return 0;
}

function scoreProfileCompleteness(user) {
  const filledCount = PROFILE_FIELDS.reduce((count, field) => {
    const value = user[field];
    return value ? count + 1 : count;
  }, 0);
  return Math.round((filledCount / PROFILE_FIELDS.length) * 10);
}

function tierForScore(score) {
  if (score >= 70) return "Hot";
  if (score >= 40) return "Warm";
  return "Cold";
}

/**
 * Computes (and upserts) the lead score for a single user.
 * Exported separately from the HTTP handler so it can also be called from
 * a batch/cron job without going through Express.
 */
export async function computeAndSaveLeadScore(userId) {
  const [user, searchHistories, cartItems, applications] = await Promise.all([
    User.findById(userId).lean(),
    SearchHistory.find({ user: userId }).lean(),
    Cart.find({ userId }).lean(),
    Student.find({ userId }).lean(),
  ]);

  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  const totalViewCount = searchHistories.reduce((sum, history) => {
    const viewsInThisHistory = (history.collegesViewed || []).reduce(
      (innerSum, c) => innerSum + (c.viewCount || 1),
      0
    );
    return sum + viewsInThisHistory;
  }, 0);

  const activityDates = [];
  searchHistories.forEach((history) => {
    (history.collegesViewed || []).forEach((c) => {
      if (c.lastViewedAt) activityDates.push(new Date(c.lastViewedAt));
    });
  });
  cartItems.forEach((item) => {
    if (item.addedAt) activityDates.push(new Date(item.addedAt));
  });
  applications.forEach((app) => {
    if (app.createdAt) activityDates.push(new Date(app.createdAt));
  });
  const mostRecentActivityDate = activityDates.length
    ? new Date(Math.max(...activityDates.map((d) => d.getTime())))
    : null;

  const applicationScore = scoreApplications(applications.length);
  const cartScore = scoreCart(cartItems.length);
  const engagementScore = scoreEngagement(totalViewCount);
  const recencyScore = scoreRecency(mostRecentActivityDate);
  const profileCompletenessScore = scoreProfileCompleteness(user);

  const score = applicationScore + cartScore + engagementScore + recencyScore + profileCompletenessScore;
  const tier = tierForScore(score);

  const factors = [];
  if (applications.length > 0) {
    factors.push(`Applied to ${applications.length} college${applications.length > 1 ? "s" : ""}`);
  }
  if (cartItems.length > 0) {
    factors.push(`${cartItems.length} course${cartItems.length > 1 ? "s" : ""} in cart`);
  }
  if (totalViewCount > 0) {
    factors.push(`Viewed colleges ${totalViewCount} time${totalViewCount > 1 ? "s" : ""}`);
  }
  if (recencyScore >= 8) {
    factors.push("Active in the last few days");
  } else if (recencyScore === 0 && mostRecentActivityDate) {
    factors.push("No recent activity (14+ days)");
  }
  if (factors.length === 0) {
    factors.push("No search, cart, or application activity recorded yet");
  }

  const leadScore = await LeadScore.findOneAndUpdate(
    { userId },
    {
      userId,
      score,
      tier,
      factors,
      breakdown: {
        applicationScore,
        cartScore,
        engagementScore,
        recencyScore,
        profileCompletenessScore,
      },
      computedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  return leadScore;
}

// GET /api/leads/score/:userId — compute (or refresh) and return one lead's score
export const getLeadScore = async (req, res) => {
  try {
    const leadScore = await computeAndSaveLeadScore(req.params.userId);
    res.json(leadScore);
  } catch (error) {
    console.error("getLeadScore error:", error);
    res.status(500).json({ message: "Failed to compute lead score", error: error.message });
  }
};

// GET /api/leads/scored?tier=Hot&page=1&limit=25 — paginated, sorted lead list for the counsellor dashboard
export const getScoredLeads = async (req, res) => {
  try {
    const { tier, page = 1, limit = 25 } = req.query;
    const filter = tier ? { tier } : {};

    const [leads, total] = await Promise.all([
      LeadScore.find(filter)
        .populate("userId", "name phone email city coursePreferred citiesPreferred")
        .sort({ score: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      LeadScore.countDocuments(filter),
    ]);

    res.json({
      leads,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    console.error("getScoredLeads error:", error);
    res.status(500).json({ message: "Failed to fetch scored leads", error: error.message });
  }
};

// POST /api/leads/recompute — admin-triggered batch recompute for all users
// Kept simple (sequential) for v1 since this is expected to run as an
// occasional/nightly job, not on every request — correctness and readable
// code matter more than raw speed here.
export const recomputeAllLeadScores = async (req, res) => {
  try {
    const users = await User.find({}, "_id").lean();
    let succeeded = 0;
    let failed = 0;

    for (const user of users) {
      try {
        await computeAndSaveLeadScore(user._id);
        succeeded++;
      } catch (err) {
        console.error(`Failed to score user ${user._id}:`, err.message);
        failed++;
      }
    }

    res.json({ message: "Recompute complete", totalUsers: users.length, succeeded, failed });
  } catch (error) {
    console.error("recomputeAllLeadScores error:", error);
    res.status(500).json({ message: "Failed to recompute lead scores", error: error.message });
  }
};

// GET /api/leads/dashboard-summary — quick counts for a dashboard header
export const getLeadScoreSummary = async (req, res) => {
  try {
    const [hot, warm, cold, total] = await Promise.all([
      LeadScore.countDocuments({ tier: "Hot" }),
      LeadScore.countDocuments({ tier: "Warm" }),
      LeadScore.countDocuments({ tier: "Cold" }),
      LeadScore.countDocuments({}),
    ]);
    res.json({ hot, warm, cold, total });
  } catch (error) {
    console.error("getLeadScoreSummary error:", error);
    res.status(500).json({ message: "Failed to fetch summary", error: error.message });
  }
};
