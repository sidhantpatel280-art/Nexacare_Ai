import { Router } from "express";

import {
  uploadReport,
  getReports,
  getReportById,
  deleteReport,
  getPatientReportsForDoctor,
} from "../controllers/reportController.js";

import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

/* ============================================================
   PATIENT REPORTS
============================================================ */

/*
 * Upload a medical report
 * POST /api/reports
 */
router.post("/", protect, upload.single("file"), uploadReport);

/*
 * Get logged-in patient's own reports
 * GET /api/reports
 */
router.get("/", protect, getReports);

/* ============================================================
   DOCTOR → PATIENT MEDICAL REPORTS
============================================================ */

/*
 * Get reports of a specific patient for the logged-in doctor
 *
 * GET /api/reports/doctor/patients/:patientId
 *
 * IMPORTANT:
 * This route MUST come before "/:id".
 */
router.get("/doctor/patients/:patientId", protect, getPatientReportsForDoctor);

/* ============================================================
   SINGLE REPORT
============================================================ */

/*
 * Get one report by ID
 * GET /api/reports/:id
 */
router.get("/:id", protect, getReportById);

/* ============================================================
   DELETE REPORT
============================================================ */

/*
 * Delete logged-in patient's report
 * DELETE /api/reports/:id
 */
router.delete("/:id", protect, deleteReport);

export default router;
