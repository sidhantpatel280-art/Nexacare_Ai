import { Router } from "express";
import { checkSymptoms, getSymptomHistory } from "../controllers/symptomController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, checkSymptoms);
router.get("/", protect, getSymptomHistory);

export default router;
