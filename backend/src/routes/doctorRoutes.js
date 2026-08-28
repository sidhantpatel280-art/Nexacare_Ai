import { Router } from "express";

import {
  searchDoctors,
  getDoctorById,
  upsertDoctorProfile,
  getMyDoctorProfile,
  getMyPatients,
} from "../controllers/doctorController.js";

import { protect } from "../middleware/auth.js";

const router = Router();

/* ============================================================
   PUBLIC DOCTOR ROUTES
============================================================ */

router.get("/", searchDoctors);

/* ============================================================
   PROTECTED DOCTOR PROFILE
============================================================ */

router.get("/me", protect, getMyDoctorProfile);

router.put("/me", protect, upsertDoctorProfile);

/* ============================================================
   DOCTOR PATIENT RECORDS
============================================================ */

router.get("/patients", protect, getMyPatients);

/* ============================================================
   DOCTOR DETAILS
============================================================ */

router.get("/:id", getDoctorById);

export default router;
