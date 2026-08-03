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
    overlay: "rgba(0,0,0,0.65)",
    heading: "#000000",
    text: "#333333",
    inputBorder: "#CCCCCC",
    inputBg: "#FFFFFF",
    accentText: "#1a56db", // Blue
    buttonGradient: "linear-gradient(135deg, #1a56db, #2563eb)", // Blue gradient
    buttonHover: "#1e40af", // Darker blue
    buttonText: "#FFFFFF",
    close: "#000000",
    successBg: "#dbeafe", // Light blue background for success
    successText: "#1a56db", // Blue text for success
    errorText: "#dc2626", // Red for errors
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
                    boxShadow: "0 20px 60px rgba(26, 86, 219, 0.15)",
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
                        fontWeight: 700,
                        transition: "transform 0.2s ease",
                    }}
                    aria-label="Close"
                    onMouseEnter={(e) => e.target.style.transform = "scale(1.2)"}
                    onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
                >
                    ×
                </span>

                {!submitted ? (
                    <>
                        <div
                            style={{
                                display: "inline-block",
                                background: "#dbeafe",
                                color: "#1a56db",
                                padding: "4px 12px",
                                borderRadius: "20px",
                                fontSize: "11px",
                                letterSpacing: "0.06em",
                                textTransform: "uppercase",
                                fontWeight: 700,
                                marginBottom: "12px",
                            }}
                        >
                            Free counselling
                        </div>
                        <h3 style={{
                            fontSize: "19px",
                            fontWeight: 700,
                            color: THEME.heading,
                            margin: "0 0 6px",
                            lineHeight: 1.3
                        }}>
                            Not sure which college is right for you?
                        </h3>
                        <p style={{
                            fontSize: "13.5px",
                            color: THEME.text,
                            margin: "0 0 20px",
                            lineHeight: 1.5
                        }}>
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
                                    transition: "border-color 0.3s ease",
                                }}
                                onFocus={(e) => e.target.style.borderColor = "#1a56db"}
                                onBlur={(e) => e.target.style.borderColor = THEME.inputBorder}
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
                                    transition: "border-color 0.3s ease",
                                }}
                                onFocus={(e) => e.target.style.borderColor = "#1a56db"}
                                onBlur={(e) => e.target.style.borderColor = THEME.inputBorder}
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
                                    transition: "border-color 0.3s ease",
                                }}
                                onFocus={(e) => e.target.style.borderColor = "#1a56db"}
                                onBlur={(e) => e.target.style.borderColor = THEME.inputBorder}
                            />

                            {error && (
                                <p style={{
                                    color: THEME.errorText,
                                    fontSize: "13px",
                                    margin: "0 0 12px",
                                    textAlign: "left"
                                }}>
                                    {error}
                                </p>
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
                                    transition: "transform 0.2s ease, box-shadow 0.3s ease",
                                }}
                                onMouseEnter={(e) => {
                                    if (!submitting) {
                                        e.target.style.transform = "translateY(-2px)";
                                        e.target.style.boxShadow = "0 8px 25px rgba(26, 86, 219, 0.3)";
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.transform = "translateY(0)";
                                    e.target.style.boxShadow = "none";
                                }}
                            >
                                {submitting ? "Sending..." : "Get a call back"}
                            </button>
                        </form>

                        <p
                            onClick={closePopup}
                            style={{
                                fontSize: "12px",
                                color: "#6b7280",
                                margin: "14px 0 0",
                                cursor: "pointer",
                                transition: "color 0.2s ease",
                                textDecoration: "underline",
                                textUnderlineOffset: "2px"
                            }}
                            onMouseEnter={(e) => e.target.style.color = "#1a56db"}
                            onMouseLeave={(e) => e.target.style.color = "#6b7280"}
                        >
                            Maybe later
                        </p>
                    </>
                ) : (
                    <div style={{
                        padding: "20px 0",
                        background: THEME.successBg,
                        borderRadius: "12px",
                        margin: "10px 0"
                    }}>
                        <div style={{
                            fontSize: "48px",
                            marginBottom: "12px"
                        }}>
                            ✅
                        </div>
                        <p style={{
                            fontSize: "17px",
                            fontWeight: 700,
                            color: THEME.successText,
                            margin: "0 0 6px"
                        }}>
                            Got it!
                        </p>
                        <p style={{
                            fontSize: "13.5px",
                            color: THEME.text,
                            margin: 0,
                            lineHeight: 1.5
                        }}>
                            Our counsellor will call you shortly.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadCapturePopup;