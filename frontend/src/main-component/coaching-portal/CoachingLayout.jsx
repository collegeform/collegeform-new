import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const CoachingLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const info = JSON.parse(localStorage.getItem("coachingCenterInfo") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("coachingToken");
    localStorage.removeItem("coachingCenterInfo");
    navigate("/partner/login");
  };

  const navItem = (path, label) => (
    <Link
      to={path}
      style={{
        padding: "10px 16px",
        borderRadius: "8px",
        textDecoration: "none",
        color: location.pathname === path ? "#696cff" : "#333",
        backgroundColor: location.pathname === path ? "#e7e7ff" : "transparent",
        fontWeight: location.pathname === path ? 600 : 400,
        display: "block",
        marginBottom: "6px",
      }}
    >
      {label}
    </Link>
  );

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f9" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 24px",
          backgroundColor: "#fff",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <div>
          <strong>College Forms — Partner CRM</strong>
          <div style={{ fontSize: "13px", color: "#888" }}>{info.name}</div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: "8px 16px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "#fff",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ display: "flex" }}>
        <div
          style={{
            width: "220px",
            padding: "20px 12px",
            minHeight: "calc(100vh - 62px)",
            backgroundColor: "#fff",
            borderRight: "1px solid #eee",
          }}
        >
          {navItem("/partner/dashboard", "Dashboard")}
          {navItem("/partner/students", "My Students")}
          {navItem("/partner/change-password", "Change Password")}
        </div>
        <div style={{ flex: 1, padding: "24px" }}>{children}</div>
      </div>
    </div>
  );
};

export default CoachingLayout;
