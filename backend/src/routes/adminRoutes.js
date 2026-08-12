import { Router } from "express";
import {
  getAnalytics,
  listUsers,
  setUserActive,
  verifyDoctor,
  listDoctorsForReview
} from "../controllers/adminController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(protect, requireRole("admin"));
router.get("/analytics", getAnalytics);
router.get("/users", listUsers);
router.patch("/users/:id/active", setUserActive);
router.get("/doctors", listDoctorsForReview);
router.patch("/doctors/:id/verify", verifyDoctor);

export default router;
