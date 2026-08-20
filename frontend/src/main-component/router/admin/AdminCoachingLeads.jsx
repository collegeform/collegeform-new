import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";
const token = () => localStorage.getItem("adminToken");

const CALL_STATUSES = ["New", "Attempted Call", "Contacted", "Interested", "Not Interested", "Follow-up Scheduled", "Admitted", "Closed - Lost"];
const COMMISSION_STATUSES = ["Not Applicable", "Pending", "Approved", "Paid"];

const AdminCoachingLeads = () => {
  const [leads, setLeads] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCenter, setFilterCenter] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [editingLead, setEditingLead] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchCenters = async () => {
    const res = await fetch(`${API_URL}/api/admin/coaching-centers`, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    const data = await res.json();
    setCenters(data.centers || []);
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterCenter) params.set("coachingCenterId", filterCenter);
      if (filterStatus) params.set("callStatus", filterStatus);
      if (search) params.set("search", search);

      const res = await fetch(`${API_URL}/api/admin/coaching-leads?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [filterCenter, filterStatus]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLeads();
  };

  const openEdit = (lead) => setEditingLead({ ...lead });

  const saveEdit = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/coaching-leads/${editingLead._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({
          callStatus: editingLead.callStatus,
          telecallerRemarks: editingLead.telecallerRemarks,
          isAdmitted: editingLead.isAdmitted,
          admittedCollege: editingLead.admittedCollege,
          commissionAmount: Number(editingLead.commissionAmount) || 0,
          commissionStatus: editingLead.commissionStatus,
          commissionNotes: editingLead.commissionNotes,
        }),
      });
      if (!res.ok) throw new Error("Could not save changes");
      setEditingLead(null);
      fetchLeads();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: "16px" }}>Coaching Partner Students (Telecalling)</h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <select value={filterCenter} onChange={(e) => setFilterCenter(e.target.value)} style={inputStyle}>
          <option value="">All Coaching Centers</option>
          {centers.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={inputStyle}>
          <option value="">All Statuses</option>
          {CALL_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "6px" }}>
          <input placeholder="Search name/phone/college" value={search} onChange={(e) => setSearch(e.target.value)} style={inputStyle} />
          <button type="submit" style={btnSecondary}>Search</button>
        </form>
      </div>

      <div style={{ background: "#fff", borderRadius: "12px", overflow: "auto" }}>
        {loading ? (
          <p style={{ padding: "20px" }}>Loading…</p>
        ) : leads.length === 0 ? (
          <p style={{ padding: "20px" }}>No students found.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f9", textAlign: "left" }}>
                <th style={thStyle}>Coaching Center</th>
                <th style={thStyle}>Student</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>Wants Admission In</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Commission</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={tdStyle}>{lead.coachingCenter?.name || "—"}</td>
                  <td style={tdStyle}>{lead.studentName}</td>
                  <td style={tdStyle}>{lead.studentPhone}</td>
                  <td style={tdStyle}>{lead.interestedCollege} {lead.interestedCourse ? `(${lead.interestedCourse})` : ""}</td>
                  <td style={tdStyle}>{lead.callStatus}</td>
                  <td style={tdStyle}>{lead.commissionStatus === "Not Applicable" ? "—" : `₹${lead.commissionAmount} (${lead.commissionStatus})`}</td>
                  <td style={tdStyle}>
                    <button onClick={() => openEdit(lead)} style={linkBtn}>Update</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editingLead && (
        <div onClick={() => setEditingLead(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: "12px", padding: "24px", width: "460px", maxWidth: "90vw", maxHeight: "85vh", overflow: "auto" }}>
            <h3>{editingLead.studentName}</h3>
            <p style={{ color: "#888", fontSize: "13px" }}>{editingLead.coachingCenter?.name} · {editingLead.studentPhone}</p>

            <label style={labelStyle}>Call Status</label>
            <select value={editingLead.callStatus} onChange={(e) => setEditingLead({ ...editingLead, callStatus: e.target.value })} style={inputStyleFull}>
              {CALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <label style={labelStyle}>Telecaller Remarks</label>
            <textarea value={editingLead.telecallerRemarks || ""} onChange={(e) => setEditingLead({ ...editingLead, telecallerRemarks: e.target.value })} style={{ ...inputStyleFull, minHeight: "60px" }} />

            <label style={labelStyle}>
              <input type="checkbox" checked={!!editingLead.isAdmitted} onChange={(e) => setEditingLead({ ...editingLead, isAdmitted: e.target.checked })} />
              {" "}Admission confirmed
            </label>

            {editingLead.isAdmitted && (
              <>
                <label style={labelStyle}>Admitted College</label>
                <input value={editingLead.admittedCollege || ""} onChange={(e) => setEditingLead({ ...editingLead, admittedCollege: e.target.value })} style={inputStyleFull} />
              </>
            )}

            <hr style={{ margin: "16px 0" }} />
            <strong>Commission (shows in partner's CRM)</strong>

            <label style={labelStyle}>Commission Amount (₹)</label>
            <input type="number" value={editingLead.commissionAmount || 0} onChange={(e) => setEditingLead({ ...editingLead, commissionAmount: e.target.value })} style={inputStyleFull} />

            <label style={labelStyle}>Commission Status</label>
            <select value={editingLead.commissionStatus} onChange={(e) => setEditingLead({ ...editingLead, commissionStatus: e.target.value })} style={inputStyleFull}>
              {COMMISSION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <label style={labelStyle}>Commission Notes</label>
            <input value={editingLead.commissionNotes || ""} onChange={(e) => setEditingLead({ ...editingLead, commissionNotes: e.target.value })} style={inputStyleFull} />

            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <button onClick={saveEdit} disabled={saving} style={btnPrimary}>{saving ? "Saving..." : "Save"}</button>
              <button onClick={() => setEditingLead(null)} style={btnSecondary}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

const inputStyle = { padding: "10px 12px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px" };
const inputStyleFull = { ...inputStyle, width: "100%", marginBottom: "10px", boxSizing: "border-box" };
const labelStyle = { display: "block", fontSize: "13px", color: "#666", marginTop: "8px", marginBottom: "4px" };
const thStyle = { padding: "12px 16px", fontSize: "13px", color: "#666" };
const tdStyle = { padding: "12px 16px", fontSize: "14px" };
const btnPrimary = { padding: "10px 16px", background: "#696cff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" };
const btnSecondary = { padding: "10px 16px", background: "#fff", border: "1px solid #ddd", borderRadius: "8px", cursor: "pointer" };
const linkBtn = { border: "none", background: "none", color: "#696cff", cursor: "pointer", padding: 0, fontSize: "13px" };

export default AdminCoachingLeads;