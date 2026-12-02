import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_HOME = {
  Admin: "/admin/rooms",
  Warden: "/warden/rooms",
  Student: "/student/rooms"
};

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.accountType)) {
    return <Navigate to={ROLE_HOME[user.accountType] || "/"} replace />;
  }

  return children;
}
