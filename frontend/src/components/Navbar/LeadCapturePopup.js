import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

// Show rules (per session):
// 1) First show: FIRST_SHOW_DELAY_MS after load, OR as soon as visitor scrolls past SCROLL_TRIGGER_PERCENT (whichever is first)
// 2) Second (last) show: REMINDER_DELAY_MS after they close it
// 3) Never a 3rd time, never after submit, never on the offers page
const SHOWN_COUNT_KEY = "cf_lead_popup_shown_count";
const SUBMITTED_KEY = "cf_lead_popup_submitted";
const FIRST_SHOW_DELAY_MS = 6000;   // was: only after 50% scroll -> now 6s
const SCROLL_TRIGGER_PERCENT = 15;  // was 50
const REMINDER_DELAY_MS = 50000;
const MAX_SHOWS_PER_SESSION = 2;

const THEME = {
  bg: "#FFFFFF", overlay: "rgba(0,0,0,0.65)", heading: "#000000", text: "#333333",
  inputBorder: "#CCCCCC", inputBg: "#FFFFFF", buttonGradient: "linear-gradient(135deg, #1a56db, #2563eb)",
  buttonText: "#FFFFFF", close: "#000000", successBg: "#dbeafe", successText: "#1a56db", errorText: "#dc2626",
};

// sessionStorage can throw (private mode / blocked) -> never let it break the page
const ss = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } },
};
const getShownCount = () => Number(ss.get(SHOWN_COUNT_KEY) || 0);
const hasSubmitted = () => ss.get(SUBMITTED_KEY) === "1";
const canShow = () => !hasSubmitted() && getShownCount() < MAX_SHOWS_PER_SESSION;
const onOffersPage = () => window.location.pathname.startsWith("/college-offers");

const inputStyle = {
  width: "100%", marginBottom: "10px", background: THEME.inputBg, border: `1px solid ${THEME.inputBorder}`,
  color: THEME.heading, borderRadius: "8px", padding: "11px 14px", fontSize: "14px", outline: "none",
  boxSizing: "border-box", transition: "border-color 0.3s ease",
};
const focusProps = {
  onFocus: (e) => (e.target.style.borderColor = "#1a56db"),
  onBlur: (e) => (e.target.style.borderColor = THEME.inputBorder),
};

const LeadCapturePopup = () => {
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const reminderTimerRef = useRef(null);
  const firstShowDoneRef = useRef(false);

  const openPopup = () => {
    if (!canShow() || onOffersPage()) return;
    setVisible(true);
    ss.set(SHOWN_COUNT_KEY, String(getShownCount() + 1));
  };

  // First show: timer OR small scroll, whichever happens first
  useEffect(() => {
    if (!canShow()) return;

    const triggerFirst = () => {
      if (firstShowDoneRef.current) return;
      firstShowDoneRef.current = true;
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timer);
      openPopup();
    };
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = ((window.scrollY || document.documentElement.scrollTop) / docHeight) * 100;
      if (pct >= SCROLL_TRIGGER_PERCENT) triggerFirst();
    };
    const timer = setTimeout(triggerFirst, FIRST_SHOW_DELAY_MS);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
    
  }, []);

  useEffect(() => () => reminderTimerRef.current && clearTimeout(reminderTimerRef.current), []);

  const closePopup = () => {
    setVisible(false);
    if (canShow() && !reminderTimerRef.current) {
      reminderTimerRef.current = setTimeout(openPopup, REMINDER_DELAY_MS);
    }
  };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const phone = form.phone.replace(/\D/g, "").slice(-10);
    if (!form.name.trim() || !phone) return setError("Name and phone are required.");
    if (!/^[6-9]\d{9}$/.test(phone)) return setError("Enter a valid 10-digit mobile number.");

    setSubmitting(true);
    setError("");
    try {
      await axios.post(
        `${API_URL}/api/banner-enquiries`,
        {
          name: form.name.trim(), phone, email: form.email.trim(),
          category: "Lead Popup", inquiry: "Requested a free callback via site popup",
        },
        { timeout: 15000 }
      );
      setSubmitted(true);
      ss.set(SUBMITTED_KEY, "1");
      if (reminderTimerRef.current) clearTimeout(reminderTimerRef.current);
      setTimeout(() => setVisible(false), 1800);
    } catch (err) {
      // Log the REAL reason so it can be debugged from the console / Network tab
      console.error("Lead popup submit failed:", err?.response?.status, err?.response?.data || err?.message);
      if (err.code === "ERR_NETWORK") setError("Network problem. Please check your internet and try again.");
      else if (err.code === "ECONNABORTED") setError("Server is taking too long. Please try again.");
      else setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      onClick={closePopup}
      style={{ position: "fixed", inset: 0, background: THEME.overlay, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: "360px", background: THEME.bg, borderRadius: "16px", padding: "28px 24px", textAlign: "center", position: "relative", boxShadow: "0 20px 60px rgba(26, 86, 219, 0.15)" }}
      >
        <span onClick={closePopup} aria-label="Close"
          style={{ position: "absolute", top: "14px", right: "16px", color: THEME.close, cursor: "pointer", fontSize: "18px", lineHeight: 1, fontWeight: 700 }}>
          ×
        </span>

        {!submitted ? (
          <>
            <div style={{ display: "inline-block", background: "#dbeafe", color: "#1a56db", padding: "4px 12px", borderRadius: "20px", fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700, marginBottom: "12px" }}>
              Free counselling
            </div>
            <h3 style={{ fontSize: "19px", fontWeight: 700, color: THEME.heading, margin: "0 0 6px", lineHeight: 1.3 }}>
              Not sure which college is right for you?
            </h3>
            <p style={{ fontSize: "13.5px", color: THEME.text, margin: "0 0 20px", lineHeight: 1.5 }}>
              Share your details, our counsellor calls you within 24 hours — free of cost.
            </p>

            <form onSubmit={handleSubmit}>
              <input type="text" name="name" placeholder="Your name" value={form.name} onChange={handleChange} required style={inputStyle} {...focusProps} />
              <input type="tel" name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} required inputMode="numeric" style={inputStyle} {...focusProps} />
              <input type="email" name="email" placeholder="Email (optional)" value={form.email} onChange={handleChange} style={{ ...inputStyle, marginBottom: "16px" }} {...focusProps} />

              {error && <p style={{ color: THEME.errorText, fontSize: "13px", margin: "0 0 12px", textAlign: "left" }}>{error}</p>}

              <button type="submit" disabled={submitting}
                style={{ width: "100%", background: THEME.buttonGradient, border: "none", color: THEME.buttonText, fontWeight: 700, fontSize: "15px", padding: "12px", borderRadius: "8px", cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Sending..." : "Get a call back"}
              </button>
            </form>

            <p onClick={closePopup} style={{ fontSize: "12px", color: "#6b7280", margin: "14px 0 0", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "2px" }}>
              Maybe later
            </p>
          </>
        ) : (
          <div style={{ padding: "20px 0", background: THEME.successBg, borderRadius: "12px", margin: "10px 0" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>✅</div>
            <p style={{ fontSize: "17px", fontWeight: 700, color: THEME.successText, margin: "0 0 6px" }}>Got it!</p>
            <p style={{ fontSize: "13.5px", color: THEME.text, margin: 0, lineHeight: 1.5 }}>Our counsellor will call you shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadCapturePopup;