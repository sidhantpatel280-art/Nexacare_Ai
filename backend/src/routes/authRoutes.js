import { Router } from "express";

import {
  register,
  registerDoctor,
  login,
  refresh,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = Router();

/* ============================================================
   PATIENT REGISTRATION
============================================================ */

router.post("/register", register);

/* ============================================================
   DOCTOR REGISTRATION
============================================================ */

router.post("/doctor-register", registerDoctor);

/* ============================================================
   LOGIN
============================================================ */

router.post("/login", login);

/* ============================================================
   REFRESH TOKEN
============================================================ */

router.post("/refresh", refresh);

/* ============================================================
   CURRENT USER
============================================================ */

router.get("/me", protect, getMe);

export default router;
