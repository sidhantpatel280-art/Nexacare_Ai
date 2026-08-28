import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Chat from "./pages/Chat";
import SymptomChecker from "./pages/SymptomChecker";
import Doctors from "./pages/Doctors";
import PatientRecords from "./pages/PatientRecords";
import Medicines from "./pages/Medicines";
import Notifications from "./pages/Notifications";
import Admin from "./pages/Admin";
import DoctorDashboard from "./pages/DoctorDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

/* ============================================================
   APPLICATION ROUTES
============================================================ */

const App: React.FC = () => {
  return (
    <Routes>
      {/* ======================================================
          PUBLIC PAGES
      ====================================================== */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      {/* ======================================================
          PATIENT DASHBOARD
      ====================================================== */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRole="patient">
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          REPORT ANALYZER
          PATIENT ONLY
      ====================================================== */}

      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRole="patient">
            <Reports />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          AI ASSISTANT
          PATIENT ONLY
      ====================================================== */}

      <Route
        path="/chat"
        element={
          <ProtectedRoute allowedRole="patient">
            <Chat />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          SYMPTOM CHECKER
          PATIENT ONLY
      ====================================================== */}

      <Route
        path="/symptom-checker"
        element={
          <ProtectedRoute allowedRole="patient">
            <SymptomChecker />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          DOCTORS DIRECTORY
          PATIENT ONLY
      ====================================================== */}

      <Route
        path="/doctors"
        element={
          <ProtectedRoute allowedRole="patient">
            <Doctors />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          PATIENT RECORDS
          DOCTOR ONLY
      ====================================================== */}

      <Route
        path="/patient-records"
        element={
          <ProtectedRoute allowedRole="doctor">
            <PatientRecords />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          MEDICINES
          PATIENT ONLY
      ====================================================== */}

      <Route
        path="/medicines"
        element={
          <ProtectedRoute allowedRole="patient">
            <Medicines />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          NOTIFICATIONS
          ALL AUTHENTICATED USERS
      ====================================================== */}

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          DOCTOR DASHBOARD
          DOCTOR ONLY
      ====================================================== */}

      <Route
        path="/doctor-dashboard"
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          ADMIN PANEL
          ADMIN ONLY
      ====================================================== */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <Admin />
          </ProtectedRoute>
        }
      />

      {/* ======================================================
          UNKNOWN ROUTE
      ====================================================== */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
