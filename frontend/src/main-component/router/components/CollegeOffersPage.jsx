import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Box, Container, Typography, TextField, InputAdornment, Grid, Card, CardMedia, CardContent,
  Chip, Button, Skeleton, Alert,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import PlaceIcon from "@mui/icons-material/Place";
import StarIcon from "@mui/icons-material/Star";
import { Link } from "react-router-dom";
import OfferApplyModal from "./OfferApplyModal";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

const fmtFees = (n) => {
  if (!n && n !== 0) return null;
  // data has both lakh values (e.g. 1.5) and rupee values (e.g. 40000)
  return n >= 1000 ? `₹${Number(n).toLocaleString("en-IN")}` : `₹${n} L`;
};

const CollegeOffersPage = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [apply, setApply] = useState({ open: false, college: null, offer: null });

  useEffect(() => {
    document.title = "College Admission Offers & Discounts | CollegeForms.in";
    axios
      .get(`${API_URL}/api/offers/colleges`, { timeout: 20000 })
      .then((res) => setColleges(res.data?.data || []))
      .catch((err) => {
        console.error("Offers load failed:", err?.response?.status, err?.message);
        setError("Could not load offers right now. Please try again in a moment.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return colleges;
    return colleges.filter((c) =>
      `${c.name} ${c.location} ${(c.courses || []).join(" ")}`.toLowerCase().includes(q)
    );
  }, [colleges, query]);

  return (
    <Box sx={{ bgcolor: "#f5f7fb", minHeight: "100vh", pb: 8 }}>
      {/* Hero */}
      <Box sx={{ background: "linear-gradient(135deg, #002147, #2d6cdf)", color: "#fff", py: { xs: 5, md: 7 }, textAlign: "center" }}>
        <Container maxWidth="md">
          <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: 26, md: 36 } }}>
            Exclusive College Admission Offers
          </Typography>
          <Typography sx={{ mt: 1, opacity: 0.9 }}>
            Hand-picked discounts on fees, available only through CollegeForms.in
          </Typography>
          <TextField
            fullWidth size="small" placeholder="Search by college, city or course"
            value={query} onChange={(e) => setQuery(e.target.value)}
            sx={{ mt: 3, bgcolor: "#fff", borderRadius: 1, maxWidth: 520 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          />
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {loading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid item xs={12} sm={6} md={4} key={i}><Skeleton variant="rounded" height={420} /></Grid>
            ))}
          </Grid>
        ) : filtered.length === 0 && !error ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h6">No offers found</Typography>
            <Typography color="text.secondary">Try a different search, or check back soon.</Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filtered.map((c) => {
              const best = c.offers[0];
              return (
                <Grid item xs={12} sm={6} md={4} key={c._id}>
                  <Card sx={{ height: "100%", display: "flex", flexDirection: "column", borderRadius: 3, overflow: "hidden", position: "relative", boxShadow: "0 4px 18px rgba(0,0,0,0.07)" }}>
                    {best?.discountPercent > 0 && (
                      <Chip
                        label={`${best.discountPercent}% OFF`} color="error" size="small"
                        sx={{ position: "absolute", top: 12, left: 12, zIndex: 2, fontWeight: 700 }}
                      />
                    )}
                    <CardMedia component="img" height="170" image={c.image} alt={c.name} loading="lazy" sx={{ objectFit: "cover" }} />

                    <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                      <Typography variant="h6" fontWeight={700} sx={{ fontSize: 17, lineHeight: 1.3 }}>
                        {c.name.split("|")[0].trim()}
                      </Typography>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 0.5, color: "text.secondary", fontSize: 13, textTransform: "capitalize" }}>
                        <Box sx={{ display: "flex", alignItems: "center" }}><PlaceIcon sx={{ fontSize: 16 }} />{c.location}</Box>
                        {c.rating > 0 && <Box sx={{ display: "flex", alignItems: "center" }}><StarIcon sx={{ fontSize: 16, color: "#f5a623" }} />{c.rating}</Box>}
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.2, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {c.shortDescription || c.description}
                      </Typography>

                      {/* Details */}
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mt: 1.5 }}>
                        {(c.minFees || c.maxFees) && (
                          <Chip size="small" variant="outlined" label={`Fees: ${fmtFees(c.minFees)} – ${fmtFees(c.maxFees)}`} />
                        )}
                        {(c.courses || []).slice(0, 3).map((course) => (
                          <Chip key={course} size="small" variant="outlined" label={course} />
                        ))}
                      </Box>

                      {/* Offers */}
                      <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1 }}>
                        {c.offers.map((o) => (
                          <Box key={o._id} sx={{ bgcolor: "#e8f5e9", border: "1px dashed #43a047", borderRadius: 2, p: 1.2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#2e7d32", fontWeight: 700, fontSize: 14 }}>
                              <LocalOfferIcon sx={{ fontSize: 16 }} />{o.discountText}
                            </Box>
                            <Typography variant="caption" display="block" fontWeight={600}>{o.title}</Typography>
                            {o.details && <Typography variant="caption" color="text.secondary" display="block">{o.details}</Typography>}
                            {o.validTill && (
                              <Typography variant="caption" color="error" display="block">
                                Valid till {new Date(o.validTill).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                              </Typography>
                            )}
                          </Box>
                        ))}
                      </Box>

                      <Box sx={{ mt: "auto", pt: 2, display: "flex", gap: 1 }}>
                        <Button
                          variant="contained" fullWidth
                          onClick={() => setApply({ open: true, college: c, offer: best })}
                          sx={{ bgcolor: "#2d6cdf", "&:hover": { bgcolor: "#255bb5" }, textTransform: "none", fontWeight: 600 }}
                        >
                          Apply for this College
                        </Button>
                        {c.slug && (
                          <Button component={Link} to={`/college/${c.slug}`} variant="outlined" sx={{ textTransform: "none", whiteSpace: "nowrap" }}>
                            Details
                          </Button>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      <OfferApplyModal
        open={apply.open}
        handleClose={() => setApply({ open: false, college: null, offer: null })}
        collegeName={apply.college?.name?.split("|")[0].trim()}
        collegeId={apply.college?._id}
        offerTitle={apply.offer ? `${apply.offer.discountText} – ${apply.offer.title}` : undefined}
      />
    </Box>
  );
};

export default CollegeOffersPage;