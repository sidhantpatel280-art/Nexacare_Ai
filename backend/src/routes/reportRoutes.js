import { Router } from "express";
import { uploadReport, getReports, getReportById, deleteReport } from "../controllers/reportController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();
router.post("/", protect, upload.single("file"), uploadReport);
router.get("/", protect, getReports);
router.get("/:id", protect, getReportById);
router.delete("/:id", protect, deleteReport);

export default router;
