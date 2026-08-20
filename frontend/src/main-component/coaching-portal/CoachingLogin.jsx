import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "../router/admin/AuthLogin.css"; // reuse the same login styling as admin login

// Falls back to production only when REACT_APP_API_URL isn't set (e.g. local
// dev). Add REACT_APP_API_URL=http://localhost:5000 to frontend/.env to hit
// your local backend instead of the live site while testing.
const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

const CoachingLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/coaching/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem("coachingToken", data.token);
      localStorage.setItem("coachingCenterInfo", JSON.stringify(data.coachingCenter));

      if (data.mustChangePassword) {
        navigate("/partner/change-password");
      } else {
        navigate("/partner/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-heading">Coaching Partner Login</h2>
        <p style={{ textAlign: "center", color: "#666", marginTop: "-10px", marginBottom: "20px" }}>
          College Forms CRM
        </p>
        <form onSubmit={handleLogin}>
          <div className="auth-input-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              className="auth-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className="auth-input-group password-input-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-container">
              <input
                type={passwordVisible ? "text" : "password"}
                id="password"
                className="auth-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setPasswordVisible(!passwordVisible)}
              >
                {passwordVisible ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          {error && <p style={{ color: "#d32f2f", fontSize: "14px", marginBottom: "10px" }}>{error}</p>}
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "16px", fontSize: "13px", color: "#888" }}>
          First time login? Use the username &amp; password given to you by College Forms —
          you'll be asked to set your own password right after.
        </p>
      </div>
    </div>
  );
};

export default CoachingLogin;