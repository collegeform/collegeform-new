import React, { useEffect, useState } from "react";
import CoachingLayout from "./CoachingLayout";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";
const token = () => localStorage.getItem("coachingToken");

const statusColors = {
  New: "#9e9e9e",
  "Attempted Call": "#ed6c02",
  Contacted: "#0288d1",
  Interested: "#7b1fa2",
  "Not Interested": "#c62828",
  "Follow-up Scheduled": "#f9a825",
  Admitted: "#2e7d32",
  "Closed - Lost": "#616161",
};

const emptyForm = {
  studentName: "",
  studentPhone: "",
  studentEmail: "",
  city: "",
  highestQualification: "",
  interestedCollege: "",
  interestedCourse: "",
  coachingCenterNotes: "",
};

const CoachingLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchLeads = async (query = "") => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/coaching/leads${query ? `?search=${encodeURIComponent(query)}` : ""}`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLeads(search);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/coaching/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not add student");
      setForm(emptyForm);
      setShowAddForm(false);
      fetchLeads();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setUploadResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_URL}/api/coaching/leads/bulk`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setUploadResult(data);
      fetchLeads();
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <CoachingLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <h2>My Students</h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <label
            style={{
              padding: "10px 16px",
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            {uploading ? "Uploading..." : "Bulk Upload (CSV)"}
            <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: "none" }} disabled={uploading} />
          </label>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ padding: "10px 16px", background: "#696cff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}
          >
            {showAddForm ? "Cancel" : "+ Add Student"}
          </button>
        </div>
      </div>

      <p style={{ color: "#888", fontSize: "13px", marginTop: "-8px" }}>
        CSV columns (any order, case-insensitive): Student Name, Student Phone, Student Email, City,
        Highest Qualification, Interested College, Interested Course, Notes
      </p>

      {uploadResult && (
        <div style={{ background: "#e8f5e9", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ✅ {uploadResult.insertedCount} students added.
          {uploadResult.skippedCount > 0 && ` ${uploadResult.skippedCount} rows skipped (missing name/phone).`}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          style={{ background: "#fff", padding: "20px", borderRadius: "12px", marginBottom: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}
        >
          <input placeholder="Student Name *" required value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} style={inputStyle} />
          <input placeholder="Student Phone *" required value={form.studentPhone} onChange={(e) => setForm({ ...form, studentPhone: e.target.value })} style={inputStyle} />
          <input placeholder="Student Email" value={form.studentEmail} onChange={(e) => setForm({ ...form, studentEmail: e.target.value })} style={inputStyle} />
          <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={inputStyle} />
          <input placeholder="Highest Qualification" value={form.highestQualification} onChange={(e) => setForm({ ...form, highestQualification: e.target.value })} style={inputStyle} />
          <input placeholder="Interested College" value={form.interestedCollege} onChange={(e) => setForm({ ...form, interestedCollege: e.target.value })} style={inputStyle} />
          <input placeholder="Interested Course/Subject" value={form.interestedCourse} onChange={(e) => setForm({ ...form, interestedCourse: e.target.value })} style={inputStyle} />
          <input placeholder="Notes" value={form.coachingCenterNotes} onChange={(e) => setForm({ ...form, coachingCenterNotes: e.target.value })} style={inputStyle} />
          <button type="submit" disabled={saving} style={{ gridColumn: "span 2", padding: "12px", background: "#696cff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>
            {saving ? "Saving..." : "Save Student"}
          </button>
        </form>
      )}

      <form onSubmit={handleSearch} style={{ marginBottom: "16px" }}>
        <input
          placeholder="Search by name, phone, or college..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, width: "300px" }}
        />
      </form>

      <div style={{ background: "#fff", borderRadius: "12px", overflow: "auto" }}>
        {loading ? (
          <p style={{ padding: "20px" }}>Loading…</p>
        ) : leads.length === 0 ? (
          <p style={{ padding: "20px" }}>No students uploaded yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f9", textAlign: "left" }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>Interested College</th>
                <th style={thStyle}>Course</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Commission</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={tdStyle}>{lead.studentName}</td>
                  <td style={tdStyle}>{lead.studentPhone}</td>
                  <td style={tdStyle}>{lead.interestedCollege || "—"}</td>
                  <td style={tdStyle}>{lead.interestedCourse || "—"}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: "4px 10px", borderRadius: "20px", fontSize: "12px", color: "#fff", background: statusColors[lead.callStatus] || "#999" }}>
                      {lead.callStatus}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {lead.commissionStatus === "Not Applicable" ? "—" : `₹${lead.commissionAmount} (${lead.commissionStatus})`}
                  </td>
                  <td style={tdStyle}>
                    <button onClick={() => setSelectedLead(lead)} style={{ border: "none", background: "none", color: "#696cff", cursor: "pointer" }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedLead && (
        <div
          onClick={() => setSelectedLead(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: "12px", padding: "24px", width: "420px", maxWidth: "90vw" }}>
            <h3>{selectedLead.studentName}</h3>
            <p><strong>Phone:</strong> {selectedLead.studentPhone}</p>
            <p><strong>Email:</strong> {selectedLead.studentEmail || "—"}</p>
            <p><strong>City:</strong> {selectedLead.city || "—"}</p>
            <p><strong>Interested College:</strong> {selectedLead.interestedCollege || "—"}</p>
            <p><strong>Interested Course:</strong> {selectedLead.interestedCourse || "—"}</p>
            <p><strong>Call Status:</strong> {selectedLead.callStatus}</p>
            <p><strong>Telecaller Remarks:</strong> {selectedLead.telecallerRemarks || "—"}</p>
            <p><strong>Admitted:</strong> {selectedLead.isAdmitted ? `Yes — ${selectedLead.admittedCollege}` : "Not yet"}</p>
            <p><strong>Commission:</strong> {selectedLead.commissionStatus === "Not Applicable" ? "—" : `₹${selectedLead.commissionAmount} (${selectedLead.commissionStatus})`}</p>
            {selectedLead.commissionNotes && <p><strong>Commission Notes:</strong> {selectedLead.commissionNotes}</p>}
            <button onClick={() => setSelectedLead(null)} style={{ marginTop: "10px", padding: "8px 16px", border: "1px solid #ddd", borderRadius: "8px", background: "#fff", cursor: "pointer" }}>
              Close
            </button>
          </div>
        </div>
      )}
    </CoachingLayout>
  );
};

const inputStyle = { padding: "10px 12px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px" };
const thStyle = { padding: "12px 16px", fontSize: "13px", color: "#666" };
const tdStyle = { padding: "12px 16px", fontSize: "14px" };

export default CoachingLeads;