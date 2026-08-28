import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type UserRole = "patient" | "doctor" | "admin";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRole,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // ============================================================
  // WAIT FOR AUTH SESSION
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your account...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // NOT LOGGED IN
  // ============================================================

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // ============================================================
  // NORMAL AUTHENTICATED ROUTE
  // ============================================================

  if (!allowedRole) {
    return <>{children}</>;
  }

  // ============================================================
  // NORMALIZE ROLE
  // ============================================================

  const role = String(user.role || "").toLowerCase();

  // ============================================================
  // INVALID ROLE
  // ============================================================

  if (!["patient", "doctor", "admin"].includes(role)) {
    console.error("INVALID USER ROLE:", user.role);

    return <Navigate to="/login" replace />;
  }

  // ============================================================
  // WRONG ROLE
  // ============================================================

  if (role !== allowedRole) {
    console.log("ROLE REDIRECT:", {
      currentRole: role,
      requiredRole: allowedRole,
      path: location.pathname,
    });

    if (role === "doctor") {
      return <Navigate to="/doctor-dashboard" replace />;
    }

    if (role === "admin") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  // ============================================================
  // AUTHORIZED
  // ============================================================

  return <>{children}</>;
};

export default ProtectedRoute;
