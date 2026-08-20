import React, { useEffect, useState } from "react";
import CoachingLayout from "./CoachingLayout";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

const StatCard = ({ label, value, color }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: "12px",
      padding: "20px",
      flex: 1,
      minWidth: "180px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      borderTop: `4px solid ${color}`,
    }}
  >
    <div style={{ fontSize: "13px", color: "#888", marginBottom: "6px" }}>{label}</div>
    <div style={{ fontSize: "28px", fontWeight: 700 }}>{value}</div>
  </div>
);

const CoachingDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("coachingToken");
    fetch(`${API_URL}/api/coaching/dashboard-stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <CoachingLayout>
      <h2 style={{ marginBottom: "20px" }}>Dashboard</h2>
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <StatCard label="Total Students Uploaded" value={stats?.totalStudents ?? 0} color="#696cff" />
          <StatCard label="Students Admitted" value={stats?.totalAdmitted ?? 0} color="#2e7d32" />
          <StatCard label="Commission Pending" value={stats?.pendingCommissionCount ?? 0} color="#ed6c02" />
          <StatCard label="Commission Earned (Approved/Paid)" value={`₹${stats?.totalCommissionEarned ?? 0}`} color="#9c27b0" />
        </div>
      )}
      <p style={{ marginTop: "24px", color: "#888", fontSize: "14px" }}>
        Go to <strong>My Students</strong> to upload new students or check admission &amp; commission status.
      </p>
    </CoachingLayout>
  );
};

export default CoachingDashboard;