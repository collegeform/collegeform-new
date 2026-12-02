import jwt from "jsonwebtoken";
import CoachingCenter from "../models/CoachingCenter.js";

// Verifies a coaching-center login token (separate token "type" from admin
// and user tokens, so a coaching center's token can NEVER be used to hit
// admin-only routes and vice versa). Attaches the verified center as
// req.coachingCenter — every coaching route MUST filter data using
// req.coachingCenter._id, never an id sent in the request body/params.
const coachingAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "No token provided, authorization denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== "coaching") {
      return res.status(403).json({ message: "Invalid token type for this route" });
    }

    const center = await CoachingCenter.findById(decoded.id).select("-password");

    if (!center) {
      return res.status(401).json({ message: "Coaching center not found" });
    }

    if (!center.isActive) {
      return res.status(403).json({ message: "This account has been deactivated. Contact College Forms." });
    }

    req.coachingCenter = center;
    next();
  } catch (error) {
    console.error("Coaching auth error:", error.message);
    res.status(401).json({ message: "Invalid token, authorization denied" });
  }
};

export default coachingAuthMiddleware;
