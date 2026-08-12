import React from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Chat from "./pages/Chat";
import SymptomChecker from "./pages/SymptomChecker";
import Doctors from "./pages/Doctors";
import Medicines from "./pages/Medicines";
import Notifications from "./pages/Notifications";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";

const App: React.FC = () => (
  <Routes>
    {/* Public Pages */}
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    {/* Protected Dashboard */}
    <Route
      path="/dashboard"
      element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      }
    />

    <Route
      path="/reports"
      element={
        <ProtectedRoute>
          <Reports />
        </ProtectedRoute>
      }
    />

    <Route
      path="/chat"
      element={
        <ProtectedRoute>
          <Chat />
        </ProtectedRoute>
      }
    />

    <Route
      path="/symptom-checker"
      element={
        <ProtectedRoute>
          <SymptomChecker />
        </ProtectedRoute>
      }
    />

    <Route
      path="/doctors"
      element={
        <ProtectedRoute>
          <Doctors />
        </ProtectedRoute>
      }
    />

    <Route
      path="/medicines"
      element={
        <ProtectedRoute>
          <Medicines />
        </ProtectedRoute>
      }
    />

    <Route
      path="/notifications"
      element={
        <ProtectedRoute>
          <Notifications />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin"
      element={
        <ProtectedRoute>
          <Admin />
        </ProtectedRoute>
      }
    />
  </Routes>
);

export default App;
