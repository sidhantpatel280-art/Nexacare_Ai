import { Router } from "express";

import {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  addPrescription,
  deleteAppointment,
} from "../controllers/appointmentController.js";

import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

// =========================
// PATIENT APPOINTMENT BOOKING
// =========================
router.post("/", protect, requireRole("patient"), bookAppointment);

// =========================
// PATIENT / DOCTOR APPOINTMENTS
// =========================
router.get("/", protect, getMyAppointments);

// =========================
// APPOINTMENT STATUS
// =========================
router.patch("/:id/status", protect, updateAppointmentStatus);

// =========================
// DOCTOR PRESCRIPTION
// =========================
router.post(
  "/:id/prescription",
  protect,
  requireRole("doctor"),
  addPrescription,
);

// =========================
// ADMIN DELETE
// =========================
router.delete("/:id", protect, requireRole("admin"), deleteAppointment);

export default router;
