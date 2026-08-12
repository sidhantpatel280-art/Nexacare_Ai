import { Router } from "express";
import {
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine
} from "../controllers/medicineController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, addMedicine);
router.get("/", protect, getMedicines);
router.put("/:id", protect, updateMedicine);
router.delete("/:id", protect, deleteMedicine);

export default router;
