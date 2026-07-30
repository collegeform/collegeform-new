import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "https://www.collegeforms.in";

// Show rules for this session (resets on new tab/browser restart):
// 1) First show: as soon as the visitor scrolls past 50% of the page
// 2) Second (last) show: if they closed it and are still around 45-60s later
// 3) Never a 3rd time in the same session, no matter what
const SHOWN_COUNT_KEY = "cf_lead_popup_shown_count";
const SUBMITTED_KEY = "cf_lead_popup_submitted";
const SCROLL_TRIGGER_PERCENT = 50;
const REMINDER_DELAY_MS = 50000; // 50s, inside the agreed 45-60s window
const MAX_SHOWS_PER_SESSION = 2;

const THEME = {
    bg: "#FFFFFF",
    overlay: "rgba(0,0,0,0.55)",
    heading: "#000000",
    text: "#333333",
    inputBorder: "#CCCCCC",
    inputBg: "#FFFFFF",
    accentText: "#000000",
    buttonGradient: "#000000",
    buttonText: "#FFFFFF",
    close: "#000000",
};

const getShownCount = () => Number(sessionStorage.getItem(SHOWN_COUNT_KEY) || 0);
const bumpShownCount = () => sessionStorage.setItem(SHOWN_COUNT_KEY, String(getShownCount() + 1));
const hasSubmitted = () => sessionStorage.getItem(SUBMITTED_KEY) === "1";

const LeadCapturePopup = () => {
    const [visible, setVisible] = useState(false);
    const [form, setForm] = useState({ name: "", phone: "", email: "" });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");

    const hasScrollTriggeredRef = useRef(false);
    const reminderTimerRef = useRef(null);

    useEffect(() => {
        if (hasSubmitted() || getShownCount() >= MAX_SHOWS_PER_SESSION) return;

        const handleScroll = () => {
            if (hasScrollTriggeredRef.current) return;

            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) return;

            const scrolledPercent = (scrollTop / docHeight) * 100;
            if (scrolledPercent >= SCROLL_TRIGGER_PERCENT) {
                hasScrollTriggeredRef.current = true;
                openPopup();
                window.removeEventListener("scroll", handleScroll);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const openPopup = () => {
        if (hasSubmitted() || getShownCount() >= MAX_SHOWS_PER_SESSION) return;
        setVisible(true);
        bumpShownCount();
    };

    const closePopup = () => {
        setVisible(false);

        // Only schedule the one-time reminder after the FIRST close, and
        // only if we haven't already used up both shows or submitted.
        if (getShownCount() < MAX_SHOWS_PER_SESSION && !hasSubmitted() && !reminderTimerRef.current) {
            reminderTimerRef.current = setTimeout(() => {
                openPopup();
            }, REMINDER_DELAY_MS);
        }
    };

    useEffect(() => {
        return () => {
            if (reminderTimerRef.current) clearTimeout(reminderTimerRef.current);
        };
    }, []);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.phone) {
            setError("Name and phone are required.");
            return;
        }
        setSubmitting(true);
        setError("");
        try {
            await axios.post(`${API_URL}/api/banner-enquiries`, {
                name: form.name,
                phone: form.phone,
                email: form.email,
                category: "Lead Popup",
                inquiry: "Requested a free callback via site popup",
            });
            setSubmitted(true);
            sessionStorage.setItem(SUBMITTED_KEY, "1");
            if (reminderTimerRef.current) clearTimeout(reminderTimerRef.current);
            setTimeout(() => setVisible(false), 1800);
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!visible) return null;

    return (
        <div
            onClick={closePopup}
            style={{
                position: "fixed",
                inset: 0,
                background: THEME.overlay,
                zIndex: 9999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: "100%",
                    maxWidth: "360px",
                    background: THEME.bg,
                    borderRadius: "16px",
                    padding: "28px 24px",
                    textAlign: "center",
                    position: "relative",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
                }}
            >
                <span
                    onClick={closePopup}
                    style={{
                        position: "absolute",
                        top: "14px",
                        right: "16px",
                        color: THEME.close,
                        cursor: "pointer",
                        fontSize: "18px",
                        lineHeight: 1,
                    }}
                    aria-label="Close"
                >
                    ×
                </span>

                {!submitted ? (
                    <>
                        <p
                            style={{
                                fontSize: "11px",
                                letterSpacing: "0.06em",
                                textTransform: "uppercase",
                                color: THEME.accentText,
                                margin: "0 0 8px",
                                fontWeight: 700,
                            }}
                        >
                            Free counselling
                        </p>
                        <h3 style={{ fontSize: "19px", fontWeight: 700, color: THEME.heading, margin: "0 0 6px" }}>
                            Not sure which college is right for you?
                        </h3>
                        <p style={{ fontSize: "13.5px", color: THEME.text, margin: "0 0 20px" }}>
                            Share your details, our counsellor calls you within 24 hours — free of cost.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="name"
                                placeholder="Your name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                style={{
                                    width: "100%",
                                    marginBottom: "10px",
                                    background: THEME.inputBg,
                                    border: `1px solid ${THEME.inputBorder}`,
                                    color: THEME.heading,
                                    borderRadius: "8px",
                                    padding: "11px 14px",
                                    fontSize: "14px",
                                    outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone number"
                                value={form.phone}
                                onChange={handleChange}
                                required
                                style={{
                                    width: "100%",
                                    marginBottom: "10px",
                                    background: THEME.inputBg,
                                    border: `1px solid ${THEME.inputBorder}`,
                                    color: THEME.heading,
                                    borderRadius: "8px",
                                    padding: "11px 14px",
                                    fontSize: "14px",
                                    outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email (optional)"
                                value={form.email}
                                onChange={handleChange}
                                style={{
                                    width: "100%",
                                    marginBottom: "16px",
                                    background: THEME.inputBg,
                                    border: `1px solid ${THEME.inputBorder}`,
                                    color: THEME.heading,
                                    borderRadius: "8px",
                                    padding: "11px 14px",
                                    fontSize: "14px",
                                    outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />

                            {error && (
                                <p style={{ color: "#F9406C", fontSize: "13px", margin: "0 0 12px" }}>{error}</p>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    width: "100%",
                                    background: THEME.buttonGradient,
                                    border: "none",
                                    color: THEME.buttonText,
                                    fontWeight: 700,
                                    fontSize: "15px",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    cursor: submitting ? "not-allowed" : "pointer",
                                    opacity: submitting ? 0.7 : 1,
                                }}
                            >
                                {submitting ? "Sending..." : "Get a call back"}
                            </button>
                        </form>

                        <p
                            onClick={closePopup}
                            style={{ fontSize: "12px", color: THEME.close, margin: "14px 0 0", cursor: "pointer" }}
                        >
                            Maybe later
                        </p>
                    </>
                ) : (
                    <div style={{ padding: "20px 0" }}>
                        <p style={{ fontSize: "17px", fontWeight: 700, color: THEME.heading, margin: "0 0 6px" }}>
                            Got it!
                        </p>
                        <p style={{ fontSize: "13.5px", color: THEME.text, margin: 0 }}>
                            Our counsellor will call you shortly.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadCapturePopup;