import { Router } from "express";
import {
  searchDoctors,
  getDoctorById,
  upsertDoctorProfile,
  getMyDoctorProfile
} from "../controllers/doctorController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.get("/", searchDoctors);
router.get("/me", protect, getMyDoctorProfile);
router.put("/me", protect, upsertDoctorProfile);
router.get("/:id", getDoctorById);

export default router;
