import { Router } from "express";

import {
  startConsultation,
  getConsultation,
  sendMessage,
  endConsultation,
} from "../controllers/consultationController.js";

import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

/* ============================================================
   START CONSULTATION
   DOCTOR ONLY
============================================================ */

router.post(
  "/:appointmentId/start",
  protect,
  requireRole("doctor"),
  startConsultation,
);

/* ============================================================
   GET CONSULTATION
   PATIENT + DOCTOR
============================================================ */

router.get(
  "/:appointmentId",
  protect,
  requireRole("patient", "doctor"),
  getConsultation,
);

/* ============================================================
   SEND MESSAGE
   PATIENT + DOCTOR
============================================================ */

router.post(
  "/:appointmentId/messages",
  protect,
  requireRole("patient", "doctor"),
  sendMessage,
);

/* ============================================================
   END CONSULTATION
   DOCTOR ONLY
============================================================ */

router.patch(
  "/:appointmentId/end",
  protect,
  requireRole("doctor"),
  endConsultation,
);

export default router;
