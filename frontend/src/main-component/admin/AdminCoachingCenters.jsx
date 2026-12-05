import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";
const token = () => localStorage.getItem("adminToken");

const emptyForm = { name: "", contactPerson: "", phone: "", email: "", city: "", notes: "" };

const AdminCoachingCenters = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null);

  const fetchCenters = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/coaching-centers`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      setCenters(data.centers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/coaching-centers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not create coaching center");
      setNewCredentials(data.loginCredentials);
      setForm(emptyForm);
      setShowForm(false);
      fetchCenters();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (center) => {
    try {
      await fetch(`${API_URL}/api/admin/coaching-centers/${center._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ isActive: !center.isActive }),
      });
      fetchCenters();
    } catch (err) {
      alert("Could not update status");
    }
  };

  const resetPassword = async (center) => {
    if (!window.confirm(`Reset password for ${center.name}? They'll need to log in with a new temporary password.`)) return;
    try {
      const res = await fetch(`${API_URL}/api/admin/coaching-centers/${center._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ resetPassword: true }),
      });
      const data = await res.json();
      setNewCredentials(data.loginCredentials);
    } catch (err) {
      alert("Could not reset password");
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2>Coaching Center Partners</h2>
        <button onClick={() => setShowForm(!showForm)} style={btnPrimary}>
          {showForm ? "Cancel" : "+ Add Coaching Center"}
        </button>
      </div>

      {newCredentials && (
        <div style={{ background: "#fff8e1", border: "1px solid #ffca28", padding: "16px", borderRadius: "10px", marginBottom: "20px" }}>
          <strong>Login details — copy these and share with the coaching center now (shown only once):</strong>
          <div style={{ marginTop: "8px", fontFamily: "monospace", fontSize: "15px" }}>
            Username: <strong>{newCredentials.username}</strong> &nbsp;|&nbsp; Temp Password: <strong>{newCredentials.tempPassword}</strong>
          </div>
          <div style={{ fontSize: "13px", color: "#795548", marginTop: "6px" }}>
            They'll be asked to set their own password the first time they log in at /partner/login.
          </div>
          <button onClick={() => setNewCredentials(null)} style={{ marginTop: "10px", ...btnSecondary }}>Dismiss</button>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: "#fff", padding: "20px", borderRadius: "12px", marginBottom: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <input placeholder="Coaching Center Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />
          <input placeholder="Phone *" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inputStyle} />
          <input placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} style={inputStyle} />
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inputStyle} />
          <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={inputStyle} />
          <input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={inputStyle} />
          <button type="submit" disabled={saving} style={{ ...btnPrimary, gridColumn: "span 2" }}>
            {saving ? "Creating..." : "Create & Generate Login"}
          </button>
        </form>
      )}

      <div style={{ background: "#fff", borderRadius: "12px", overflow: "auto" }}>
        {loading ? (
          <p style={{ padding: "20px" }}>Loading…</p>
        ) : centers.length === 0 ? (
          <p style={{ padding: "20px" }}>No coaching centers added yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f9", textAlign: "left" }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Username</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>City</th>
                <th style={thStyle}>Students</th>
                <th style={thStyle}>Admitted</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {centers.map((c) => (
                <tr key={c._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={tdStyle}>{c.name}</td>
                  <td style={tdStyle}>{c.username}</td>
                  <td style={tdStyle}>{c.phone}</td>
                  <td style={tdStyle}>{c.city || "—"}</td>
                  <td style={tdStyle}>{c.studentCount}</td>
                  <td style={tdStyle}>{c.admittedCount}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: "4px 10px", borderRadius: "20px", fontSize: "12px", color: "#fff", background: c.isActive ? "#2e7d32" : "#c62828" }}>
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <button onClick={() => toggleActive(c)} style={linkBtn}>{c.isActive ? "Deactivate" : "Activate"}</button>
                    {" | "}
                    <button onClick={() => resetPassword(c)} style={linkBtn}>Reset Password</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

const inputStyle = { padding: "10px 12px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px" };
const thStyle = { padding: "12px 16px", fontSize: "13px", color: "#666" };
const tdStyle = { padding: "12px 16px", fontSize: "14px" };
const btnPrimary = { padding: "10px 16px", background: "#696cff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" };
const btnSecondary = { padding: "8px 14px", background: "#fff", border: "1px solid #ddd", borderRadius: "8px", cursor: "pointer" };
const linkBtn = { border: "none", background: "none", color: "#696cff", cursor: "pointer", padding: 0, fontSize: "13px" };

export default AdminCoachingCenters;