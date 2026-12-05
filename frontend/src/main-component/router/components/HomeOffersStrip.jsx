import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Box, Container, Typography, Grid, Card, CardMedia, CardContent, Chip, Button } from "@mui/material";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

/**
 * Homepage section: "Live Admission Offers".
 * Shows the 3 best offers (highest discount first) and sends visitors to /college-offers/.
 * Renders NOTHING until at least one offer exists, so an empty section never shows.
 */
const HomeOffersStrip = () => {
  const [colleges, setColleges] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/offers/colleges`, { timeout: 15000 })
      .then((r) => setColleges((r.data?.data || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  if (colleges.length === 0) return null;

  return (
    <Box component="section" sx={{ py: { xs: 5, md: 7 }, bgcolor: "#f5f7fb" }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Chip icon={<LocalOfferIcon />} label="Limited time" color="error" size="small" sx={{ mb: 1, fontWeight: 700 }} />
          <Typography component="h2" variant="h4" fontWeight={800} sx={{ fontSize: { xs: 24, md: 32 }, color: "#002147" }}>
            Live Admission Offers & Fee Discounts
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Apply through College Forms and save on admission fees. Free counselling included.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {colleges.map((c) => {
            const best = c.offers?.[0];
            return (
              <Grid item xs={12} md={4} key={c._id}>
                <Card sx={{ height: "100%", borderRadius: 3, overflow: "hidden", position: "relative", boxShadow: "0 4px 18px rgba(0,0,0,0.08)" }}>
                  {best?.discountPercent > 0 && (
                    <Chip label={`${best.discountPercent}% OFF`} color="error" size="small"
                      sx={{ position: "absolute", top: 12, left: 12, zIndex: 2, fontWeight: 700 }} />
                  )}
                  <CardMedia component="img" height="150" image={c.image} alt={c.name} loading="lazy" sx={{ objectFit: "cover" }} />
                  <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ fontSize: 17 }}>{c.name.split("|")[0].trim()}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ textTransform: "capitalize", mb: 1 }}>{c.location}</Typography>
                    {best && (
                      <Typography sx={{ color: "#2e7d32", fontWeight: 700, fontSize: 14 }}>{best.discountText}</Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <Box sx={{ textAlign: "center", mt: 4 }}>
          <Button component={Link} to="/college-offers/" variant="contained" size="large"
            sx={{ bgcolor: "#2d6cdf", "&:hover": { bgcolor: "#255bb5" }, textTransform: "none", fontWeight: 700, px: 5, borderRadius: 2 }}>
            View all offers
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HomeOffersStrip;