import express from "express";
import jwt from "jsonwebtoken";
import CoachingCenter from "../models/CoachingCenter.js";
import coachingAuthMiddleware from "../middleware/coachingAuthMiddleware.js";

const router = express.Router();

// POST /api/coaching/login
// Coaching center logs in with the username/password College Forms admin
// gave them. Response tells the frontend if this is their first login
// (mustChangePassword) so the UI can force the password-change screen
// before letting them see anything else.
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const center = await CoachingCenter.findOne({ username: username.trim().toLowerCase() });

    if (!center) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    if (!center.isActive) {
      return res.status(403).json({ message: "This account has been deactivated. Contact College Forms." });
    }

    const isMatch = await center.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
      { id: center._id, type: "coaching" },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      success: true,
      token,
      mustChangePassword: center.mustChangePassword,
      coachingCenter: {
        id: center._id,
        name: center.name,
        username: center.username,
        city: center.city,
      },
    });
  } catch (error) {
    console.error("Coaching login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

// POST /api/coaching/change-password  (protected)
// Used both for the forced first-login change and for any later voluntary
// password change from settings.
router.post("/change-password", coachingAuthMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const center = await CoachingCenter.findById(req.coachingCenter._id);

    // Skip the current-password check only on the very first forced change,
    // since the admin-issued temporary password is meant to be replaced —
    // but if it's not their first login anymore, we do require it.
    if (!center.mustChangePassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required" });
      }
      const isMatch = await center.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
    }

    center.password = newPassword; // pre('save') hook hashes this
    center.mustChangePassword = false;
    await center.save();

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error while changing password" });
  }
});

// GET /api/coaching/me  (protected) — used on app load to confirm token + get profile
router.get("/me", coachingAuthMiddleware, async (req, res) => {
  res.json({ coachingCenter: req.coachingCenter });
});

export default router;
