import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../router/admin/AuthLogin.css";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

const CoachingChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstLogin, setIsFirstLogin] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("coachingToken");
    if (!token) {
      navigate("/partner/login");
      return;
    }
    // If they're not on their first login (came here voluntarily from settings),
    // we'll ask for their current password too.
    fetch(`${API_URL}/api/coaching/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setIsFirstLogin(!!data?.coachingCenter?.mustChangePassword))
      .catch(() => {});
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("coachingToken");
      const response = await fetch(`${API_URL}/api/coaching/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update password");

      setSuccess(true);
      setTimeout(() => navigate("/partner/dashboard"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-heading">{isFirstLogin ? "Set Your Password" : "Change Password"}</h2>
        <p style={{ textAlign: "center", color: "#666", marginTop: "-10px", marginBottom: "20px" }}>
          {isFirstLogin
            ? "This is your first login — please set a new password to continue."
            : "Enter your current password and choose a new one."}
        </p>
        <form onSubmit={handleSubmit}>
          {!isFirstLogin && (
            <div className="auth-input-group">
              <label>Current Password</label>
              <input
                type="password"
                className="auth-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
          )}
          <div className="auth-input-group password-input-group">
            <label>New Password</label>
            <div className="password-input-container">
              <input
                type={visible ? "text" : "password"}
                className="auth-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button type="button" className="password-toggle-btn" onClick={() => setVisible(!visible)}>
                {visible ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div className="auth-input-group">
            <label>Confirm New Password</label>
            <input
              type={visible ? "text" : "password"}
              className="auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: "#d32f2f", fontSize: "14px", marginBottom: "10px" }}>{error}</p>}
          {success && <p style={{ color: "#2e7d32", fontSize: "14px", marginBottom: "10px" }}>Password updated! Redirecting…</p>}
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Saving..." : "Save Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CoachingChangePassword;