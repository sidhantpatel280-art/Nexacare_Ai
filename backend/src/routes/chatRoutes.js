import { Router } from "express";
import { sendMessage, getHistory, listSessions } from "../controllers/chatController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, sendMessage);
router.get("/sessions", protect, listSessions);
router.get("/:sessionId", protect, getHistory);

export default router;
