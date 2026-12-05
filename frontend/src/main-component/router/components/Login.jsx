// components/Login.js
import React, { useState, useContext } from 'react';
import { Helmet } from 'react-helmet';
import './Signup.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import PhoneIcon from "@mui/icons-material/Phone";
import LockIcon from "@mui/icons-material/Lock";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CarouselSection from './CarouselSection';

const Login = () => {
  const { 
    sendLoginOtp, 
    verifyLoginOtp, 
    loading, 
    error, 
    otpSent, 
    otpPhone, 
    resendOtp, 
    clearError,
    resetOtpState,
    resendTimer
  } = useContext(AuthContext);
  
  const navigate = useNavigate();
  const location = useLocation();
  
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [localError, setLocalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Get the intended destination or default to home
  const from = location.state?.from?.pathname || "/";

  // Handle back button - reset OTP state
  const handleBack = () => {
    resetOtpState();
    setLocalError("");
    setSuccessMessage("");
    setOtp("");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");
    clearError();

    // Validation
    if (!phone) {
      setLocalError("Phone number is required");
      return;
    }

    if (phone.length !== 10) {
      setLocalError("Please enter a valid 10-digit phone number");
      return;
    }

    if (!/^\d+$/.test(phone)) {
      setLocalError("Phone number should contain only digits");
      return;
    }

    // Send OTP for login
    const result = await sendLoginOtp(phone);
    
    if (result.success) {
      setSuccessMessage(`OTP sent successfully to ${phone}`);
    } else {
      setLocalError(result.error || "Failed to send OTP. Please try again.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");
    clearError();

    // Validation
    if (!otp) {
      setLocalError("OTP is required");
      return;
    }

    if (otp.length !== 6) {
      setLocalError("Please enter a valid 6-digit OTP");
      return;
    }

    if (!/^\d+$/.test(otp)) {
      setLocalError("OTP should contain only digits");
      return;
    }

    const result = await verifyLoginOtp(otp);
    
    if (result.success) {
      setSuccessMessage("Login successful! Redirecting...");
      setTimeout(() => {
        // Redirect to the intended destination instead of always "/"
        navigate(from, { replace: true });
      }, 1000);
    } else {
      setLocalError(result.error || "Invalid OTP. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    setLocalError("");
    setSuccessMessage("");
    clearError();

    const result = await resendOtp();
    
    if (result.success) {
      setSuccessMessage("OTP resent successfully!");
    } else {
      setLocalError(result.error || "Failed to resend OTP. Please try again.");
    }
  };

  // Format timer display
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="containerss">
      <Helmet><meta name="robots" content="noindex, follow" /><title>Login | College Forms</title></Helmet>
      <div className="signup-form text-start">
        <Link to={'/'} className="img-div">
          <img src="/img/college-logo-2.png" width={"200px"} alt="College Logo" />
        </Link>
        
        <h1 className='text-start'>
          {otpSent ? (
            <div className="d-flex align-items-center">
              <button 
                type="button" 
                className="btn btn-link p-0 me-2 back-btn"
                onClick={handleBack}
                disabled={loading}
              >
                <ArrowBackIcon />
              </button>
              Verify OTP
            </div>
          ) : (
            "Login to Your Account"
          )}
        </h1>
        
        {/* Success Message */}
        {successMessage && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            <i className="fas fa-check-circle me-2"></i>
            {successMessage}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setSuccessMessage("")}
            ></button>
          </div>
        )}
        
        {/* Error Messages */}
        {(error || localError) && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error || localError}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => { clearError(); setLocalError(""); }}
            ></button>
          </div>
        )}
        
        {!otpSent ? (
          <form onSubmit={handleSendOtp} className='attractive-form'>
            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Phone Number <span className="text-danger">*</span>
              </label>
              <div className="input-container">
                <PhoneIcon className="input-icon" />
                <input 
                  type="tel" 
                  id="phone" 
                  name="phone" 
                  placeholder="Enter your 10-digit phone number" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  required 
                  className="sleek-input"
                  maxLength="10"
                  disabled={loading}
                />
              </div>
              <div className="form-text">
                Enter your registered phone number to receive OTP
              </div>
            </div>
            
            <button 
              type="submit" 
              className="submit-btn w-100" 
              disabled={loading || !phone || phone.length !== 10}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Sending OTP...
                </>
              ) : (
                <>
                  Send OTP <LockIcon className="ms-2" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className='attractive-form'>
            <div className="form-group">
              <label htmlFor="otp" className="form-label">
                OTP Verification <span className="text-danger">*</span>
              </label>
              <div className="input-container">
                <LockIcon className="input-icon" />
                <input 
                  type="text" 
                  id="otp" 
                  name="otp" 
                  placeholder="Enter 6-digit OTP" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required 
                  className="sleek-input"
                  maxLength="6"
                  disabled={loading}
                />
              </div>
              <div className="form-text">
                Enter the OTP sent to your phone number
              </div>
            </div>
            
            <div className="otp-info mb-3">
              <p className="mb-1">
                <small>OTP sent to: <strong>+91 {otpPhone}</strong></small>
              </p>
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  Didn't receive OTP? 
                </small>
                <button 
                  type="button" 
                  className="btn btn-link p-0 text-primary resend-btn" 
                  onClick={handleResendOtp}
                  disabled={loading || resendTimer > 0}
                >
                  {resendTimer > 0 ? (
                    `Resend in ${formatTimer(resendTimer)}`
                  ) : (
                    "Resend OTP"
                  )}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="submit-btn w-100" 
              disabled={loading || !otp || otp.length !== 6}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Login <LockIcon className="ms-2" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="text-center mt-4">
          <p className="mb-0">
            Don't have an account?{' '}
            <Link 
              to="/user/signup" 
              className="text-primary fw-bold"
              onClick={() => resetOtpState()}
              state={{ from: location.state?.from || { pathname: "/" } }} // ← KEY FIX: Pass state to signup
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
      <div>
        <CarouselSection/>
      </div>
    </div>
  );
};

export default Login;