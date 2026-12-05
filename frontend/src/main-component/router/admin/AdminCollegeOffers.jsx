import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  Box, Typography, TextField, Button, Autocomplete, Grid, Paper, Table, TableHead, TableRow,
  TableCell, TableBody, Switch, IconButton, Tabs, Tab, Alert, Select, MenuItem,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const API_URL = "https://www.collegeforms.in";
// ⚠️ change this key if your admin panel stores the token under a different name
const getToken = () => localStorage.getItem("adminToken") || "";

const EMPTY = { college: null, title: "", discountText: "", discountPercent: "", details: "", validTill: "" };

const AdminCollegeOffers = () => {
  const [tab, setTab] = useState(0);
  const [colleges, setColleges] = useState([]);
  const [offers, setOffers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const api = useCallback(
    () => axios.create({ baseURL: `${API_URL}/api/offers`, headers: { Authorization: `Bearer ${getToken()}` } }),
    []
  );

  const load = useCallback(async () => {
    try {
      const [o, l] = await Promise.all([api().get("/admin/all"), api().get("/admin/leads")]);
      setOffers(o.data.data || []);
      setLeads(l.data.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load (are you logged in as admin?)" });
    }
  }, [api]);

  useEffect(() => {
    axios.get(`${API_URL}/api/colleges`).then((r) => setColleges(Array.isArray(r.data) ? r.data : r.data?.colleges || [])).catch(() => {});
    load();
  }, [load]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api().post("/admin", {
        collegeId: form.college?._id, title: form.title, discountText: form.discountText,
        discountPercent: form.discountPercent, details: form.details, validTill: form.validTill || null,
      });
      setForm(EMPTY);
      setMsg({ type: "success", text: "Offer added" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err?.response?.data?.message || "Could not save" });
    }
  };

  const toggle = async (o) => { await api().put(`/admin/${o._id}`, { isActive: !o.isActive }); load(); };
  const remove = async (o) => { if (window.confirm("Delete this offer?")) { await api().delete(`/admin/${o._id}`); load(); } };
  const setLeadStatus = async (l, status) => { await api().put(`/admin/leads/${l._id}`, { status }); load(); };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>College Offers</Typography>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label={`Offers (${offers.length})`} />
        <Tab label={`Applications (${leads.length})`} />
      </Tabs>

      {tab === 0 && (
        <>
          <Paper component="form" onSubmit={save} sx={{ p: 2, mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={colleges} value={form.college}
                  getOptionLabel={(c) => c.name || ""} isOptionEqualToValue={(a, b) => a._id === b._id}
                  onChange={(_, v) => setForm((p) => ({ ...p, college: v }))}
                  renderInput={(p) => <TextField {...p} label="College *" size="small" required />}
                />
              </Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="small" label="Offer title * (e.g. Early Bird Offer)" value={form.title} onChange={set("title")} required /></Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="small" label="Discount text * (e.g. 20% OFF on first-year fees)" value={form.discountText} onChange={set("discountText")} required /></Grid>
              <Grid item xs={6} md={3}><TextField fullWidth size="small" type="number" label="Discount %" value={form.discountPercent} onChange={set("discountPercent")} /></Grid>
              <Grid item xs={6} md={3}><TextField fullWidth size="small" type="date" label="Valid till" InputLabelProps={{ shrink: true }} value={form.validTill} onChange={set("validTill")} /></Grid>
              <Grid item xs={12}><TextField fullWidth size="small" multiline minRows={2} label="Details / terms" value={form.details} onChange={set("details")} /></Grid>
              <Grid item xs={12}><Button type="submit" variant="contained">Add Offer</Button></Grid>
            </Grid>
          </Paper>

          <Paper sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead><TableRow>
                <TableCell>College</TableCell><TableCell>Offer</TableCell><TableCell>Discount</TableCell>
                <TableCell>Valid till</TableCell><TableCell>Active</TableCell><TableCell />
              </TableRow></TableHead>
              <TableBody>
                {offers.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell>{o.collegeId?.name || "—"}</TableCell>
                    <TableCell>{o.title}</TableCell>
                    <TableCell>{o.discountText}</TableCell>
                    <TableCell>{o.validTill ? new Date(o.validTill).toLocaleDateString() : "No expiry"}</TableCell>
                    <TableCell><Switch checked={o.isActive} onChange={() => toggle(o)} /></TableCell>
                    <TableCell><IconButton onClick={() => remove(o)}><DeleteIcon /></IconButton></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}

      {tab === 1 && (
        <Paper sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead><TableRow>
              <TableCell>Date</TableCell><TableCell>College</TableCell><TableCell>Student</TableCell><TableCell>Contact</TableCell>
              <TableCell>Current</TableCell><TableCell>Preferred</TableCell><TableCell>Budget</TableCell><TableCell>Exam</TableCell><TableCell>Status</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {leads.map((l) => (
                <TableRow key={l._id}>
                  <TableCell>{new Date(l.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>{l.collegeName}<br /><small>{l.offerTitle}</small></TableCell>
                  <TableCell>{l.name}</TableCell>
                  <TableCell>{l.studentNumber}{l.alternateNumber && <><br />{l.alternateNumber}</>}<br />{l.email}</TableCell>
                  <TableCell>{l.currentCourse} {l.currentPercentage && `(${l.currentPercentage}%)`}<br />{l.currentCity}</TableCell>
                  <TableCell>{l.coursePreferred}<br />{l.cityPreferred}</TableCell>
                  <TableCell>{l.budget}</TableCell>
                  <TableCell>{l.competitiveExam} {l.examScore}</TableCell>
                  <TableCell>
                    <Select size="small" value={l.status} onChange={(e) => setLeadStatus(l, e.target.value)}>
                      <MenuItem value="pending">Pending</MenuItem><MenuItem value="contacted">Contacted</MenuItem><MenuItem value="completed">Completed</MenuItem>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
};

export default AdminCollegeOffers;