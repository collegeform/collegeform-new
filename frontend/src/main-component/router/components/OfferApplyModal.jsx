import React, { useState } from "react";
import axios from "axios";
import {
  Modal, Box, Typography, TextField, Button, Grid, IconButton, CircularProgress,
  Alert, MenuItem, Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in" ;

const BUDGETS = [
  "Below ₹1 Lakh / year",
  "₹1 – 2 Lakh / year",
  "₹2 – 3 Lakh / year",
  "₹3 – 5 Lakh / year",
  "₹5 – 10 Lakh / year",
  "Above ₹10 Lakh / year",
];

const EMPTY = {
  name: "", studentNumber: "", alternateNumber: "", email: "",
  currentCourse: "", currentPercentage: "",
  coursePreferred: "", currentCity: "", cityPreferred: "",
  budget: "", competitiveExam: "", examScore: "",
};

/**
 * Props:
 *  open, handleClose
 *  collegeName, collegeId  -> college the student is applying to
 *  offerTitle              -> (optional) offer being claimed
 */
const OfferApplyModal = ({ open, handleClose, collegeName, collegeId, offerTitle }) => {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const reset = () => { setForm(EMPTY); setDone(false); setError(""); };
  const close = () => { reset(); handleClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = form.studentNumber.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(num)) return setError("Enter a valid 10-digit student mobile number");
    if (form.alternateNumber && !/^[6-9]\d{9}$/.test(form.alternateNumber.replace(/\D/g, "").slice(-10)))
      return setError("Alternate number is not valid");

    setSubmitting(true);
    setError("");
    try {
      await axios.post(
        `${API_URL}/api/offers/apply`,
        { ...form, studentNumber: num, collegeId, collegeName, offerTitle },
        { timeout: 15000 }
      );
      setDone(true);
      setTimeout(close, 2500);
    } catch (err) {
      console.error("Apply submit failed:", err?.response?.status, err?.response?.data || err?.message);
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, extra = {}) => (
    <TextField
      fullWidth size="small" name={name} label={label} value={form[name]}
      onChange={handleChange} disabled={submitting} {...extra}
    />
  );

  return (
    <Modal open={open} onClose={close} sx={{ backdropFilter: "blur(8px)", backgroundColor: "rgba(0,0,0,0.6)" }}>
      <Box
        sx={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          width: { xs: "94%", sm: 640 }, maxHeight: "92vh", overflowY: "auto",
          bgcolor: "#fff", borderRadius: 2, boxShadow: 24, p: { xs: 2.5, sm: 4 },
        }}
      >
        <IconButton onClick={close} sx={{ position: "absolute", top: 10, right: 10, color: "#002147" }}>
          <CloseIcon />
        </IconButton>

        {done ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <CheckCircleIcon sx={{ fontSize: 80, color: "#4CAF50" }} />
            <Typography variant="h5" fontWeight={700} color="#4CAF50" gutterBottom>Thank you!</Typography>
            <Typography color="text.secondary">
              Your application for {collegeName} has been received. Our counsellor will contact you shortly.
            </Typography>
          </Box>
        ) : (
          <form onSubmit={handleSubmit}>
            <Typography variant="h6" fontWeight={700} color="#002147">
              Apply{collegeName ? ` to ${collegeName}` : " Now"}
            </Typography>
            {offerTitle && (
              <Chip icon={<LocalOfferIcon />} color="success" size="small" label={offerTitle} sx={{ mt: 1 }} />
            )}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2.5 }}>
              Fill in your details and we'll help you claim this admission offer.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}

            <Grid container spacing={2}>
              <Grid item xs={12}>{field("name", "Name *", { required: true })}</Grid>
              <Grid item xs={12} sm={6}>
                {field("studentNumber", "Student Number *", { required: true, type: "tel", inputProps: { maxLength: 13 } })}
              </Grid>
              <Grid item xs={12} sm={6}>
                {field("alternateNumber", "Alternate Number", { type: "tel", inputProps: { maxLength: 13 } })}
              </Grid>
              <Grid item xs={12}>{field("email", "Email ID *", { required: true, type: "email" })}</Grid>

              <Grid item xs={12} sm={8}>{field("currentCourse", "Current Course (e.g. 12th PCM)")}</Grid>
              <Grid item xs={12} sm={4}>{field("currentPercentage", "Current %")}</Grid>

              <Grid item xs={12}>{field("coursePreferred", "Course Preferred *", { required: true })}</Grid>
              <Grid item xs={12} sm={6}>{field("currentCity", "Current City")}</Grid>
              <Grid item xs={12} sm={6}>{field("cityPreferred", "City Preferred *", { required: true })}</Grid>

              <Grid item xs={12}>
                <TextField select fullWidth size="small" name="budget" label="Budget" value={form.budget} onChange={handleChange} disabled={submitting}>
                  {BUDGETS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={8}>{field("competitiveExam", "Competitive Exam (JEE, NEET, CUET…)")}</Grid>
              <Grid item xs={12} sm={4}>{field("examScore", "Score / Rank")}</Grid>
            </Grid>

            <Button
              type="submit" variant="contained" fullWidth disabled={submitting}
              sx={{ mt: 3, bgcolor: "#2d6cdf", "&:hover": { bgcolor: "#255bb5" }, py: 1.2, fontWeight: 600, textTransform: "none", borderRadius: "6px" }}
            >
              {submitting ? <><CircularProgress size={20} sx={{ color: "white", mr: 1 }} />Submitting...</> : "Apply for this College"}
            </Button>
          </form>
        )}
      </Box>
    </Modal>
  );
};

export default OfferApplyModal;