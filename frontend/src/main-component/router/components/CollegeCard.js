import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import VerifiedIcon from "@mui/icons-material/Verified";
import { Snackbar, Alert } from "@mui/material";

// Justdial-style redesign — ALL business logic below (cart, apply, snackbar)
// is unchanged from the previous version. Only the JSX/markup and styling
// were redesigned. See DESIGN-SYSTEM-justdial-redesign.md for the full
// design system this follows.
const JD_COLORS = {
  blue: "#0B5FBA",
  blueDark: "#08488C",
  yellow: "#FFC220",
  yellowDark: "#E8A800",
  text: "#1A1D29",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  green: "#1BA672",
  surface: "#F7F8FA",
};

const CollegeCard = ({ college, onApplyClick, selectedCourse }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { addToCart, isItemInCart, cartCount } = useCart();
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const onsendClick = () => {
    const userToken = localStorage.getItem("userToken");
    if (userToken) {
      navigate("/step", { state: { college } });
    } else {
      navigate('/user/login', {
        state: { from: location }
      });
    }
  };

  const handleAddToCart = async () => {
    if (!selectedCourseDetails) return;

    const cartItemData = {
      collegeId: college.id || college._id,
      collegeName: college.name,
      collegeLocation: college.location,
      collegeImage: college.image,
      courseName: selectedCourseDetails.courseName,
      originalFees: selectedCourseDetails.originalFees,
      discountedFees: selectedCourseDetails.discountedFees,
      slug: college.slug
    };

    try {
      await addToCart(cartItemData);
      showSnackbar("Course added to cart successfully!");
    } catch (error) {
      if (error.message.includes("login")) {
        showSnackbar("Please login to add items to cart", "warning");
        setTimeout(() => navigate('/user/login', {
          state: { from: location }
        }), 1500);
      } else if (error.message.includes("already in cart")) {
        showSnackbar("This course is already in your cart", "info");
      } else {
        showSnackbar("Failed to add course to cart", "error");
      }
    }
  };

  const availableCourses = college.coursePricing || [];
  const selectedCourseDetails = selectedCourse
    ? availableCourses.find(course => course.courseName === selectedCourse)
    : null;

  const isCourseInCart = selectedCourseDetails
    ? isItemInCart(college.id || college._id, selectedCourseDetails.courseName)
    : false;

  // Course tags: up to 4 course names shown as chips so a visitor can
  // compare colleges without opening each one — the core Justdial promise.
  const courseTags = (college.courses || []).slice(0, 4);
  const extraCourseCount = (college.courses || []).length - courseTags.length;

  const rating = college.rating || 0;
  const fullStars = Math.round(rating);

  return (
    <>
      <div
        className="jd-college-card"
        style={{
          background: "#FFFFFF",
          border: `1px solid ${JD_COLORS.border}`,
          borderRadius: "10px",
          padding: "16px",
          marginBottom: "16px",
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          transition: "box-shadow 0.15s ease, border-color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 4px 16px rgba(11,95,186,0.10)";
          e.currentTarget.style.borderColor = JD_COLORS.blue;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "none";
          e.currentTarget.style.borderColor = JD_COLORS.border;
        }}
      >
        {/* Photo */}
        <Link to={`/college/${college.slug}/`} style={{ flexShrink: 0 }}>
          <img
            alt={`Image of ${college.name}`}
            src={college.image}
            style={{
              width: "120px",
              height: "120px",
              objectFit: "cover",
              borderRadius: "8px",
              border: `1px solid ${JD_COLORS.border}`,
            }}
          />
        </Link>

        {/* Main content */}
        <div style={{ flex: "1 1 280px", minWidth: 0 }}>
          {/* Name row + top-college badge */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
            <Link
              to={`/college/${college.slug}/`}
              style={{ color: JD_COLORS.blue, fontWeight: 700, fontSize: "17px", textDecoration: "none" }}
            >
              {college.name}
            </Link>
            {college.isTopCollege && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  background: "rgba(27,166,114,0.10)",
                  color: JD_COLORS.green,
                  fontSize: "12px",
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: "20px",
                  whiteSpace: "nowrap",
                }}
              >
                <VerifiedIcon style={{ fontSize: "14px" }} />
                Top College
              </span>
            )}
          </div>

          {/* Rating + location */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px", flexWrap: "wrap" }}>
            {rating > 0 && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "2px" }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} style={{ color: n <= fullStars ? JD_COLORS.yellow : JD_COLORS.border, fontSize: "15px" }}>★</span>
                ))}
                <span style={{ color: JD_COLORS.textMuted, fontSize: "13px", marginLeft: "4px" }}>{rating.toFixed(1)}</span>
              </span>
            )}
            <span style={{ color: JD_COLORS.textMuted, fontSize: "13px" }}>
              📍 {college.location}
            </span>
          </div>

          {/* Course tags */}
          {courseTags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
              {courseTags.map((course, i) => (
                <span
                  key={i}
                  style={{
                    background: JD_COLORS.surface,
                    color: JD_COLORS.text,
                    fontSize: "12.5px",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    border: `1px solid ${JD_COLORS.border}`,
                  }}
                >
                  {course}
                </span>
              ))}
              {extraCourseCount > 0 && (
                <span style={{ color: JD_COLORS.textMuted, fontSize: "12.5px", padding: "3px 4px" }}>
                  +{extraCourseCount} more
                </span>
              )}
            </div>
          )}

          {/* Fees + exams meta row */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px", fontSize: "13.5px", color: JD_COLORS.text, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 600 }}>
              ₹{college.minFees?.toLocaleString("en-IN")} – {college.maxFees?.toLocaleString("en-IN")} Lakh
            </span>
            {college.exams?.length > 0 && (
              <>
                <span style={{ color: JD_COLORS.border }}>|</span>
                <span style={{ color: JD_COLORS.textMuted }}>
                  {college.exams.slice(0, 4).join(", ")}
                  {college.exams.length > 4 && " ..."}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p style={{ marginTop: "8px", color: JD_COLORS.textMuted, fontSize: "13px", lineHeight: 1.5 }}>
            {college.description?.length > 200
              ? `${college.description.slice(0, 220)}...`
              : college.description}
          </p>

          {/* Selected course pricing */}
          {selectedCourseDetails && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", margin: "8px 0" }}>
              <span
                style={{
                  background: JD_COLORS.blue,
                  color: "#fff",
                  padding: "4px 14px",
                  borderRadius: "20px",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {selectedCourseDetails.courseName}
              </span>
              <span>
                <span style={{ fontWeight: 700, color: JD_COLORS.green }}>
                  ₹{selectedCourseDetails.discountedFees?.toLocaleString('en-IN')}
                </span>{" "}
                <span style={{ textDecoration: "line-through", color: JD_COLORS.textMuted, fontSize: "13px" }}>
                  ₹{selectedCourseDetails.originalFees?.toLocaleString('en-IN')}
                </span>
              </span>
            </div>
          )}

          {/* CTAs — yellow primary (Justdial's signature action color), blue outline secondary */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "10px", flexWrap: "wrap" }}>
            <button
              onClick={onsendClick}
              style={{
                background: JD_COLORS.yellow,
                color: JD_COLORS.text,
                border: "none",
                borderRadius: "6px",
                padding: "10px 22px",
                fontWeight: 700,
                fontSize: "14px",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = JD_COLORS.yellowDark)}
              onMouseLeave={(e) => (e.currentTarget.style.background = JD_COLORS.yellow)}
            >
              Apply Now
            </button>

            {selectedCourseDetails && (
              <button
                onClick={handleAddToCart}
                disabled={isCourseInCart}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: isCourseInCart ? JD_COLORS.green : "#fff",
                  color: isCourseInCart ? "#fff" : JD_COLORS.blue,
                  border: `1.5px solid ${isCourseInCart ? JD_COLORS.green : JD_COLORS.blue}`,
                  borderRadius: "6px",
                  padding: "9px 20px",
                  fontWeight: 600,
                  fontSize: "14px",
                  cursor: isCourseInCart ? "default" : "pointer",
                }}
              >
                {isCourseInCart ? (
                  <>
                    <CheckIcon fontSize="small" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCartIcon fontSize="small" />
                    Add to Cart
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CollegeCard;
