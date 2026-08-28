import jwt from "jsonwebtoken";
import User from "../models/User.js";

/* ============================================================
   PROTECT
   Authenticate user using JWT access token
============================================================ */

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    /* --------------------------------------------------------
       CHECK AUTHORIZATION HEADER
    -------------------------------------------------------- */

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized, no token",
      });
    }

    /* --------------------------------------------------------
       GET TOKEN
    -------------------------------------------------------- */

    const token = header.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Not authorized, no token",
      });
    }

    /* --------------------------------------------------------
       VERIFY JWT
    -------------------------------------------------------- */

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /* --------------------------------------------------------
       GET USER FROM DATABASE
    -------------------------------------------------------- */

    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "User not found or inactive",
      });
    }

    /* ========================================================
       DEBUG: AUTHENTICATED USER
    ======================================================== */

    console.log("========================================");
    console.log("🔐 AUTH USER");
    console.log({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });
    console.log("========================================");

    /* --------------------------------------------------------
       ATTACH USER TO REQUEST
    -------------------------------------------------------- */

    req.user = user;

    next();
  } catch (err) {
    console.error("========================================");
    console.error("❌ AUTH ERROR");
    console.error(err.message);
    console.error("========================================");

    return res.status(401).json({
      message: "Not authorized, token invalid or expired",
    });
  }
};

/* ============================================================
   REQUIRE ROLE
   Example:
   requireRole("doctor")
   requireRole("patient")
   requireRole("admin")
============================================================ */

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    console.log("========================================");
    console.log("🔐 ROLE AUTHORIZATION CHECK");

    /* --------------------------------------------------------
       CHECK AUTHENTICATED USER
    -------------------------------------------------------- */

    if (!req.user) {
      console.error("❌ ROLE CHECK FAILED: USER NOT FOUND");

      console.log("========================================");

      return res.status(401).json({
        message: "Not authorized: user not found",
      });
    }

    /* --------------------------------------------------------
       GET USER ROLE
       Normalize role to avoid:
       Doctor
       DOCTOR
       doctor
       doctor 
       etc.
    -------------------------------------------------------- */

    const userRole = String(req.user.role || "")
      .trim()
      .toLowerCase();

    /* --------------------------------------------------------
       NORMALIZE REQUIRED ROLES
    -------------------------------------------------------- */

    const allowedRoles = roles.map((role) => String(role).trim().toLowerCase());

    /* --------------------------------------------------------
       DEBUG INFORMATION
    -------------------------------------------------------- */

    console.log("Authenticated User:", {
      id: req.user._id?.toString(),
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });

    console.log("Normalized User Role:", userRole);

    console.log("Required Roles:", roles);

    console.log("Normalized Required Roles:", allowedRoles);

    console.log("========================================");

    /* --------------------------------------------------------
       CHECK ROLE PERMISSION
    -------------------------------------------------------- */

    if (!allowedRoles.includes(userRole)) {
      console.error("========================================");
      console.error("❌ ROLE DENIED");
      console.error("User role:", userRole);
      console.error("Required roles:", allowedRoles);
      console.error("========================================");

      return res.status(403).json({
        message: "Forbidden: insufficient permissions",
        userRole,
        requiredRole: allowedRoles,
      });
    }

    /* --------------------------------------------------------
       ROLE VERIFIED
    -------------------------------------------------------- */

    console.log("========================================");
    console.log("✅ ROLE AUTHORIZED");
    console.log("User:", req.user.email);
    console.log("Role:", userRole);
    console.log("========================================");

    next();
  };
