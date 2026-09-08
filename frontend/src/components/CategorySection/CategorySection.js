import React from "react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import CoursesCategory from "../../api/CoursesCategory";
import cImag from "../../images/shape/1.svg";
import cImag2 from "../../images/shape/2.svg";
import cImag3 from "../../images/shape/3.svg";
import cImag4 from "../../images/shape/4.svg";
import { motion } from "framer-motion";
import {
    FaUniversity,
    FaBookOpen,
    FaBriefcase,
    FaCompass,
    FaCheckCircle,
    FaArrowRight,
    FaStar,
} from "react-icons/fa";
const ClickHandler = () => {
    window.scrollTo(10, 0);
};

const settings = {
    dots: false,
    arrows: false,
    infinite: true,
    speed: 3000,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2000,
    cssEase: "linear",
    pauseOnHover: false,
    responsive: [
        {
            breakpoint: 1200,
            settings: { slidesToShow: 4 }
        },
        {
            breakpoint: 991,
            settings: { slidesToShow: 3 }
        },
        {
            breakpoint: 767,
            settings: { slidesToShow: 2 }
        },
        {
            breakpoint: 480,
            settings: { slidesToShow: 1 }
        }
    ]
};

// ---- NEW: Service Packages data (all sold at ₹499) ----
const SERVICE_PACKAGES = [
    {
        id: "college-selection",
        title: "College Selection",
        desc: "Expert help shortlisting the right colleges based on your marks, budget & goals.",
        Icon: FaUniversity,
        gradient: "linear-gradient(135deg, #4540E1, #7C5CFC)",
    },
    {
        id: "course-counseling",
        title: "Course Counseling",
        desc: "1-on-1 guidance to pick the course that actually fits your interest & career path.",
        Icon: FaBookOpen,
        gradient: "linear-gradient(135deg, #0467FD, #4CC9F0)",
        popular: true,
    },
    {
        id: "placement-assistance",
        title: "Placement Assistance",
        desc: "Resume, interview prep & placement support to land your first job faster.",
        Icon: FaBriefcase,
        gradient: "linear-gradient(135deg, #15A280, #4CE0B3)",
    },
    {
        id: "career-counseling",
        title: "Career Counseling",
        desc: "Personalized career roadmap sessions with our expert counsellors.",
        Icon: FaCompass,
        gradient: "linear-gradient(135deg, #F9406C, #FF8A65)",
    },
];

const SERVICE_PRICE = 499;
const API_URL = "https://www.collegeforms.in";

const CategorySection = (props) => {
    const [logos, setLogos] = useState([]);

    const fetchLogos = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/logos`);
            setLogos(response.data);
            console.log(response.data);

        } catch (error) {
            console.log("Error fetching logos:", error);
        }
    };

    useEffect(() => {
        fetchLogos();
    }, []);

    // ---- NEW: Service Packages state/logic ----
    const [selectedServices, setSelectedServices] = useState([]);
    const [showHint, setShowHint] = useState(false);

    const toggleService = (id) => {
        setSelectedServices((prev) =>
            prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
        );
        setShowHint(false);
    };

    // Builds the signup link. If the student picked services, we pass them
    // along as a query param so the signup flow can reference/pre-fill them.
    const getStartedLink =
        selectedServices.length > 0
            ? `/user/signup?services=${encodeURIComponent(selectedServices.join(","))}`
            : "/user/signup";

    const handleGetStartedClick = (e) => {
        if (selectedServices.length === 0) {
            e.preventDefault();
            setShowHint(true);
        } else {
            ClickHandler();
        }
    };

    return (
        <>
            <section className={`wpo-courses-section ${props.cClass}`}>
                <div className="container-fluid">
                    <div className="how-it-works-section">
                        <h2 className="how-it-works-title">
                            Apply Now & Save! Limited-Time <span> Application Discounts </span>
                            <span className="arrow-svg">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="50"
                                    height="30"
                                    viewBox="0 0 38 15"
                                    fill="none"
                                >
                                    <path d="M10 7.519l-.939-.344h0l.939.344zm14.386-1.205l-.981-.192.981.192zm1.276 5.509l.537.843.148-.094.107-.139-.792-.611zm4.819-4.304l-.385-.923h0l.385.923zm7.227.707a1 1 0 0 0 0-1.414L31.343.448a1 1 0 0 0-1.414 0 1 1 0 0 0 0 1.414l5.657 5.657-5.657 5.657a1 1 0 0 0 1.414 1.414l6.364-6.364zM1 7.519l.554.833.029-.019.094-.061.361-.23 1.277-.77c1.054-.609 2.397-1.32 3.629-1.787.617-.234 1.17-.392 1.623-.455.477-.066.707-.008.788.034.025.013.031.021.039.034a.56.56 0 0 1 .058.235c.029.327-.047.906-.39 1.842l1.878.689c.383-1.044.571-1.949.505-2.705-.072-.815-.45-1.493-1.16-1.865-.627-.329-1.358-.332-1.993-.244-.659.092-1.367.305-2.056.566-1.381.523-2.833 1.297-3.921 1.925l-1.341.808-.385.245-.104.068-.028.018c-.011.007-.011.007.543.84zm8.061-.344c-.198.54-.328 1.038-.36 1.484-.032.441.024.94.325 1.364.319.45.786.64 1.21.697.403.054.824-.001 1.21-.09.775-.179 1.694-.566 2.633-1.014l3.023-1.554c2.115-1.122 4.107-2.168 5.476-2.524.329-.086.573-.117.742-.115s.195.038.161.014c-.15-.105.085-.139-.076.685l1.963.384c.192-.98.152-2.083-.74-2.707-.405-.283-.868-.37-1.28-.376s-.849.069-1.274.179c-1.65.43-3.888 1.621-5.909 2.693l-2.948 1.517c-.92.439-1.673.743-2.221.87-.276.064-.429.065-.492.057-.043-.006.066.003.155.127.07.099.024.131.038-.063.014-.187.078-.49.243-.94l-1.878-.689zm14.343-1.053c-.361 1.844-.474 3.185-.413 4.161.059.95.294 1.72.811 2.215.567.544 1.242.546 1.664.459a2.34 2.34 0 0 0 .502-.167l.15-.076.049-.028.018-.011c.013-.008.013-.008-.524-.852l-.536-.844.019-.012c-.038.018-.064.027-.084.032-.037.008.053-.013.125.056.021.02-.151-.135-.198-.895-.046-.734.034-1.887.38-3.652l-1.963-.384zm2.257 5.701l.791.611.024-.031.08-.101.311-.377 1.093-1.213c.922-.954 2.005-1.894 2.904-2.27l-.771-1.846c-1.31.547-2.637 1.758-3.572 2.725l-1.184 1.314-.341.414-.093.117-.025.032c-.10.013-.10.013.781.624zm5.204-3.381c.989-.413 1.791-.42 2.697-.307.871.108 2.083.385 3.437.385v-2c-1.197 0-2.041-.226-3.19-.369-1.114-.139-2.297-.146-3.715.447l.771 1.846z" fill="#1B7AFF"></path>
                                </svg>
                            </span>
                        </h2>
                        <p className="how-it-works-description text-center m-auto">
                            Don't miss out! Grab exclusive application fee waivers and offers before they're gone.
                        </p>
                    </div>

                    <div className="wpo-courses-slider pt-0 gap-5">
                        <Slider {...settings}>
                            {logos.map((logo, index) => (
                                <div className="text-center px-2" key={index}>
                                    <div className="category-card p-2 rounded-5 d-flex flex-column align-items-center position-relative"
                                        style={{ width: "240px", height: "200px" }}>

                                        {/* Discount Badge */}
                                        {logo.discount && (
                                            <motion.div
                                                style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    right: '10px',
                                                    background: 'linear-gradient(to bottom, #695eff, #2534ff)',
                                                    color: 'white',
                                                    padding: '8px 12px',
                                                    borderRadius: '4px',
                                                    fontSize: '14px',
                                                    fontWeight: 'bold',
                                                    boxShadow: '3px 3px 0 rgba(0,0,0,0.2)',
                                                    transform: 'rotate(5deg)',
                                                    borderBottom: '3px solid rgba(0,0,0,0.1)',
                                                    zIndex: 10
                                                }}
                                                initial={{
                                                    scale: 0.8,
                                                    opacity: 0,
                                                    y: -20
                                                }}
                                                animate={{
                                                    scale: 1,
                                                    opacity: 1,
                                                    y: 0,
                                                    rotate: [5, -5, 5], // Gentle rocking
                                                }}
                                                transition={{
                                                    duration: 0.5,
                                                    rotate: {
                                                        repeat: Infinity,
                                                        duration: 2,
                                                        ease: "easeInOut"
                                                    },
                                                    scale: {
                                                        type: "spring",
                                                        stiffness: 200,
                                                        damping: 10
                                                    }
                                                }}
                                                whileHover={{
                                                    scale: 1.05,
                                                    boxShadow: '5px 5px 0 rgba(0,0,0,0.2)',
                                                    transition: { duration: 0.2 }
                                                }}
                                                whileTap={{
                                                    scale: 0.95,
                                                    boxShadow: '1px 1px 0 rgba(0,0,0,0.2)'
                                                }}
                                            >
                                                UP TO {logo.discount}% OFF
                                            </motion.div>
                                        )}

                                        <Link
                                            to={`/college/${logo.slug}/`}
                                            onClick={ClickHandler}
                                            style={{ textDecoration: 'none', color: 'inherit' }}
                                        >
                                            <img
                                                style={{
                                                    width: "200px",
                                                    height: "180px",
                                                    objectFit: "contain",
                                                    cursor: 'pointer'
                                                }}
                                                src={logo.image}
                                                alt={logo.collegeName}
                                            />

                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    </div>
                </div>
            </section>

            {/* ---- NEW: Service Packages section (below slider, slider untouched above) ---- */}
            <section
                className="wpo-service-packages-section"
                style={{
                    padding: "70px 0",
                    background: "linear-gradient(180deg, #F8F9FF 0%, #FFFFFF 100%)",
                }}
            >
                <div className="container">
                    <div className="text-center mb-5">
                        <span
                            style={{
                                display: "inline-block",
                                background: "#EDEBFF",
                                color: "#4540E1",
                                fontWeight: 700,
                                fontSize: "13px",
                                letterSpacing: "0.5px",
                                padding: "6px 16px",
                                borderRadius: "20px",
                                marginBottom: "14px",
                            }}
                        >
                            TRUSTED BY 1000+ STUDENTS
                        </span>
                        <h2 style={{ fontSize: "32px", fontWeight: 800, color: "#1A1A2E", marginBottom: "10px" }}>
                            Everything You Need — Flat{" "}
                            <span style={{ color: "#4540E1" }}>₹{SERVICE_PRICE}</span> Per Service
                        </h2>
                        <p style={{ color: "#6C6C80", fontSize: "16px", maxWidth: "560px", margin: "0 auto" }}>
                            No confusing packages, no hidden fees. Pick what you need, our experts take it from there.
                        </p>
                    </div>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                            gap: "24px",
                            marginBottom: "36px",
                        }}
                    >
                        {SERVICE_PACKAGES.map((service) => {
                            const isSelected = selectedServices.includes(service.id);
                            const { Icon } = service;
                            return (
                                <motion.div
                                    key={service.id}
                                    onClick={() => toggleService(service.id)}
                                    whileHover={{ y: -6 }}
                                    whileTap={{ scale: 0.98 }}
                                    style={{
                                        cursor: "pointer",
                                        background: "#fff",
                                        borderRadius: "18px",
                                        padding: "28px 22px",
                                        textAlign: "center",
                                        border: isSelected ? "2px solid #4540E1" : "2px solid #F0F0F7",
                                        boxShadow: isSelected
                                            ? "0 16px 36px rgba(69,64,225,0.22)"
                                            : "0 8px 24px rgba(20,20,50,0.06)",
                                        transition: "border 0.2s ease, box-shadow 0.2s ease",
                                        position: "relative",
                                    }}
                                >
                                    {service.popular && (
                                        <span
                                            style={{
                                                position: "absolute",
                                                top: "-12px",
                                                left: "50%",
                                                transform: "translateX(-50%)",
                                                background: "linear-gradient(135deg, #FF8A00, #FF4C27)",
                                                color: "#fff",
                                                fontSize: "11px",
                                                fontWeight: 700,
                                                padding: "4px 14px",
                                                borderRadius: "20px",
                                                whiteSpace: "nowrap",
                                                boxShadow: "0 4px 10px rgba(255,76,39,0.35)",
                                            }}
                                        >
                                            ⭐ MOST REQUESTED
                                        </span>
                                    )}

                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "16px",
                                            right: "16px",
                                            width: "24px",
                                            height: "24px",
                                            borderRadius: "50%",
                                            border: isSelected ? "none" : "2px solid #E2E2EE",
                                            background: isSelected ? "#4540E1" : "#fff",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "#fff",
                                            fontSize: "13px",
                                        }}
                                    >
                                        {isSelected && <FaCheckCircle />}
                                    </div>

                                    <div
                                        style={{
                                            width: "62px",
                                            height: "62px",
                                            borderRadius: "16px",
                                            background: service.gradient,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            margin: "0 auto 16px",
                                            boxShadow: "0 8px 18px rgba(69,64,225,0.25)",
                                        }}
                                    >
                                        <Icon size={26} color="#fff" />
                                    </div>

                                    <h4 style={{ fontSize: "18px", fontWeight: 700, color: "#1A1A2E", marginBottom: "8px" }}>
                                        {service.title}
                                    </h4>
                                    <p style={{ fontSize: "13.5px", color: "#7A7A8C", marginBottom: "16px", minHeight: "56px", lineHeight: 1.5 }}>
                                        {service.desc}
                                    </p>
                                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px" }}>
                                        <span style={{ fontSize: "22px", fontWeight: 800, color: "#15A280" }}>
                                            ₹{SERVICE_PRICE}
                                        </span>
                                        <span style={{ fontSize: "12px", color: "#B0B0C0", textDecoration: "line-through" }}>
                                            ₹999
                                        </span> 
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
 
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "18px" }}>
                        {[...Array(5)].map((_, i) => (
                            <FaStar key={i} color="#FFB800" size={15} />
                        ))}
                        <span style={{ fontSize: "13px", color: "#7A7A8C", marginLeft: "6px" }}>
                            Rated 4.8/5 by students who booked a service
                        </span>
                    </div>

                    {showHint && (
                        <p style={{ color: "#F9406C", textAlign: "center", marginBottom: "14px", fontSize: "14px" }}>
                            Select at least one service above to continue.
                        </p>
                    )}

                    <div className="text-center">
                        <Link
                            to={getStartedLink}
                            onClick={handleGetStartedClick}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "10px",
                                background: "linear-gradient(135deg, #4540E1, #6A5CFF)",
                                color: "#fff",
                                border: "none",
                                padding: "16px 40px",
                                borderRadius: "10px",
                                fontWeight: 700,
                                fontSize: "16px",
                                cursor: "pointer",
                                textDecoration: "none",
                                boxShadow: "0 10px 24px rgba(69,64,225,0.3)",
                            }}
                        >
                            Get Started
                            {selectedServices.length > 0
                                ? ` — ₹${selectedServices.length * SERVICE_PRICE}`
                                : ` @ ₹${SERVICE_PRICE}`}
                            <FaArrowRight />
                        </Link>
                        <p style={{ fontSize: "12.5px", color: "#A0A0B0", marginTop: "12px" }}>
                            You'll create your free student account to continue — takes less than a minute.
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
};

export default CategorySection;