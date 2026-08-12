import { Router } from "express";
import {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  addPrescription
} from "../controllers/appointmentController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, bookAppointment);
router.get("/", protect, getMyAppointments);
router.patch("/:id/status", protect, updateAppointmentStatus);
router.post("/:id/prescription", protect, requireRole("doctor"), addPrescription);

export default router;
