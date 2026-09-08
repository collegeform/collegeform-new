import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";
const token = () => localStorage.getItem("adminToken");

const TIER_COLORS = {
  Hot: { bg: "#ffe5e5", text: "#d9363e" },
  Warm: { bg: "#fff3cd", text: "#a67c00" },
  Cold: { bg: "#e6e6e6", text: "#666" },
};

const AdminLeadScores = () => {
  const [leads, setLeads] = useState([]);
  const [summary, setSummary] = useState({ hot: 0, warm: 0, cold: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filterTier, setFilterTier] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [recomputing, setRecomputing] = useState(false);

  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_URL}/api/leads/dashboard-summary`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "25" });
      if (filterTier) params.set("tier", filterTier);

      const res = await fetch(`${API_URL}/api/leads/scored?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      setLeads(data.leads || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  useEffect(() => {
    fetchLeads();
    
  }, [filterTier, page]);

  const handleRecompute = async () => {
    setRecomputing(true);
    try {
      const res = await fetch(`${API_URL}/api/leads/recompute`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      alert(`Recomputed ${data.succeeded} of ${data.totalUsers} leads.`);
      fetchSummary();
      fetchLeads();
    } catch (err) {
      alert("Recompute failed: " + err.message);
    } finally {
      setRecomputing(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>Lead Scoring</h2>
        <button onClick={handleRecompute} disabled={recomputing} style={btnPrimary}>
          {recomputing ? "Recomputing…" : "Recompute All Scores"}
        </button>
      </div>

      <p style={{ color: "#666", marginBottom: "20px", maxWidth: "700px" }}>
        Scores are computed from search activity, cart adds, and applications
        already in the system — no manual data entry needed. Sort by score to
        call the hottest leads first. Click "Recompute All Scores" after a
        busy day to refresh everyone's numbers.
      </p>

      <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
        <SummaryCard label="Hot" count={summary.hot} color={TIER_COLORS.Hot} active={filterTier === "Hot"} onClick={() => { setFilterTier("Hot"); setPage(1); }} />
        <SummaryCard label="Warm" count={summary.warm} color={TIER_COLORS.Warm} active={filterTier === "Warm"} onClick={() => { setFilterTier("Warm"); setPage(1); }} />
        <SummaryCard label="Cold" count={summary.cold} color={TIER_COLORS.Cold} active={filterTier === "Cold"} onClick={() => { setFilterTier("Cold"); setPage(1); }} />
        <SummaryCard label="All Leads" count={summary.total} color={{ bg: "#e8eaff", text: "#4540E1" }} active={filterTier === ""} onClick={() => { setFilterTier(""); setPage(1); }} />
      </div>

      <div style={{ background: "#fff", borderRadius: "12px", overflow: "auto" }}>
        {loading ? (
          <p style={{ padding: "20px" }}>Loading…</p>
        ) : leads.length === 0 ? (
          <p style={{ padding: "20px" }}>
            No scored leads yet. Click "Recompute All Scores" above to generate the first batch.
          </p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
                <th style={thStyle}>Score</th>
                <th style={thStyle}>Tier</th>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>Preferred Course / City</th>
                <th style={thStyle}>Why this score</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const user = lead.userId || {};
                const colors = TIER_COLORS[lead.tier] || TIER_COLORS.Cold;
                return (
                  <tr key={lead._id} style={{ borderBottom: "1px solid #f2f2f2" }}>
                    <td style={{ ...tdStyle, fontWeight: 700, fontSize: "16px" }}>{lead.score}</td>
                    <td style={tdStyle}>
                      <span style={{ background: colors.bg, color: colors.text, padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 }}>
                        {lead.tier}
                      </span>
                    </td>
                    <td style={tdStyle}>{user.name || "—"}</td>
                    <td style={tdStyle}>{user.phone || "—"}</td>
                    <td style={tdStyle}>{[user.coursePreferred, user.citiesPreferred].filter(Boolean).join(" / ") || "—"}</td>
                    <td style={{ ...tdStyle, fontSize: "13px", color: "#666" }}>
                      {(lead.factors || []).join(" • ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", gap: "8px", marginTop: "16px", alignItems: "center" }}>
          <button style={btnSecondary} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span style={{ fontSize: "14px", color: "#666" }}>Page {page} of {totalPages}</span>
          <button style={btnSecondary} disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </AdminLayout>
  );
};

const SummaryCard = ({ label, count, color, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      flex: "1 1 140px",
      textAlign: "left",
      padding: "16px 20px",
      borderRadius: "12px",
      border: active ? `2px solid ${color.text}` : "2px solid transparent",
      background: color.bg,
      cursor: "pointer",
    }}
  >
    <div style={{ fontSize: "13px", color: color.text, fontWeight: 600 }}>{label}</div>
    <div style={{ fontSize: "26px", fontWeight: 800, color: color.text }}>{count}</div>
  </button>
);

const thStyle = { padding: "12px 16px", fontSize: "13px", color: "#666" };
const tdStyle = { padding: "12px 16px", fontSize: "14px" };
const btnPrimary = { padding: "10px 16px", background: "#696cff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" };
const btnSecondary = { padding: "8px 14px", background: "#fff", border: "1px solid #ddd", borderRadius: "8px", cursor: "pointer" };

export default AdminLeadScores;
