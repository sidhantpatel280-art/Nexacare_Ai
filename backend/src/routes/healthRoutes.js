import { Router } from "express";
import { getDashboard, updateProfile, getDietSuggestions } from "../controllers/healthController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.get("/dashboard", protect, getDashboard);
router.put("/profile", protect, updateProfile);
router.get("/diet-suggestions", protect, getDietSuggestions);

export default router;
