import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// ============================================================
// ROUTES
// ============================================================

import authRoutes from "./routes/authRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import symptomRoutes from "./routes/symptomRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// ============================================================
// CONSULTATION ROUTES
// Doctor ↔ Patient Consultation System
// ============================================================

import consultationRoutes from "./routes/consultationRoutes.js";

// ============================================================
// CREATE EXPRESS APP
// ============================================================

const app = express();

// ============================================================
// DATABASE
// ============================================================

connectDB();

// ============================================================
// SECURITY
// ============================================================

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  }),
);

// ============================================================
// BODY PARSER
// ============================================================

app.use(
  express.json({
    limit: "2mb",
  }),
);

// ============================================================
// HTTP REQUEST LOGGER
// ============================================================

app.use(morgan("dev"));

// ============================================================
// RATE LIMITING
// ============================================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
});

app.use("/api", limiter);

// ============================================================
// HEALTH CHECK
// ============================================================

app.get("/api/health-check", (req, res) => {
  res.json({
    status: "ok",
    time: new Date(),
  });
});

// ============================================================
// ROOT API
// ============================================================

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Welcome to NexaCare API",
  });
});

// ============================================================
// AUTHENTICATION
// ============================================================

app.use("/api/auth", authRoutes);

// ============================================================
// HEALTH
// ============================================================

app.use("/api/health", healthRoutes);

// ============================================================
// MEDICAL REPORTS
// ============================================================

app.use("/api/reports", reportRoutes);

// ============================================================
// AI CHAT
// ============================================================

app.use("/api/chat", chatRoutes);

// ============================================================
// AI SYMPTOM CHECKER
// ============================================================

app.use("/api/symptom-checker", symptomRoutes);

// ============================================================
// DOCTORS
// ============================================================

app.use("/api/doctors", doctorRoutes);

// ============================================================
// APPOINTMENTS
// ============================================================

app.use("/api/appointments", appointmentRoutes);

// ============================================================
// MEDICINES
// ============================================================

app.use("/api/medicines", medicineRoutes);

// ============================================================
// NOTIFICATIONS
// ============================================================

app.use("/api/notifications", notificationRoutes);

// ============================================================
// ADMIN
// ============================================================

app.use("/api/admin", adminRoutes);

// ============================================================
// DOCTOR ↔ PATIENT CONSULTATION
// ============================================================
//
// Start consultation:
// POST /api/consultations/:appointmentId/start
//
// Get consultation:
// GET /api/consultations/:appointmentId
//
// Send message:
// POST /api/consultations/:appointmentId/messages
//
// End consultation:
// PATCH /api/consultations/:appointmentId/end
//
// ============================================================

app.use("/api/consultations", consultationRoutes);

// ============================================================
// 404 — ROUTE NOT FOUND
// ============================================================

app.use(notFound);

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

app.use(errorHandler);

// ============================================================
// SERVER
// ============================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`NexaCare API running on port ${PORT}`);
});
