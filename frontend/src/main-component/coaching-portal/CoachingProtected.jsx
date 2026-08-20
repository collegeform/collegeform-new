import React from "react";
import { Navigate } from "react-router-dom";

const CoachingProtected = ({ children }) => {
  const token = localStorage.getItem("coachingToken");

  if (!token) {
    return <Navigate to="/partner/login" replace />;
  }

  return children;
};

export default CoachingProtected;
