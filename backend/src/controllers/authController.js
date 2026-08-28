import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ============================================================
// ACCESS TOKEN
// ============================================================

const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });
};

// ============================================================
// REFRESH TOKEN
// ============================================================

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  });
};

// ============================================================
// REGISTER PATIENT
// ============================================================

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Normal registration always creates a patient account.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "patient",
    });

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    res.status(201).json({
      success: true,
      message: "Patient account created successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },

      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// ============================================================
// REGISTER DOCTOR
// ============================================================

export const registerDoctor = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Create a separate doctor account.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "doctor",
    });

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    res.status(201).json({
      success: true,
      message: "Doctor account created successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },

      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// ============================================================
// LOGIN
// ============================================================

export const login = async (req, res, next) => {
  try {
    console.log("");
    console.log("========================================");
    console.log("🔥 LOGIN CONTROLLER HIT");
    console.log("========================================");

    const { email, password } = req.body;

    // ----------------------------------------------------------
    // BASIC VALIDATION
    // ----------------------------------------------------------

    if (!email || !password) {
      console.log("❌ LOGIN FAILED: EMAIL OR PASSWORD MISSING");

      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // ----------------------------------------------------------
    // NORMALIZE EMAIL
    // ----------------------------------------------------------

    const normalizedEmail = email.toLowerCase().trim();

    console.log("LOGIN EMAIL:", normalizedEmail);

    console.log("JWT SECRET:", process.env.JWT_SECRET ? "FOUND" : "MISSING");

    console.log(
      "JWT REFRESH SECRET:",
      process.env.JWT_REFRESH_SECRET ? "FOUND" : "MISSING",
    );

    // ----------------------------------------------------------
    // FIND USER
    // ----------------------------------------------------------

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    console.log("");
    console.log("🔎 LOGIN USER CHECK:");
    console.log({
      found: !!user,
      email: user?.email || null,
      role: user?.role || null,
      isActive: user?.isActive ?? null,
      hasPasswordHash: !!user?.password,
    });

    // ----------------------------------------------------------
    // USER NOT FOUND
    // ----------------------------------------------------------

    if (!user) {
      console.log("");
      console.log("❌ LOGIN FAILED: USER NOT FOUND");
      console.log("========================================");

      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // ----------------------------------------------------------
    // CHECK ACCOUNT STATUS
    // ----------------------------------------------------------

    if (!user.isActive) {
      console.log("");
      console.log("❌ LOGIN FAILED: USER ACCOUNT INACTIVE");
      console.log("========================================");

      return res.status(403).json({
        message: "Your account is inactive",
      });
    }

    // ----------------------------------------------------------
    // PASSWORD CHECK
    // ----------------------------------------------------------

    const isPasswordCorrect = await user.comparePassword(password);

    console.log("");
    console.log("🔐 PASSWORD CHECK:");
    console.log({
      correct: isPasswordCorrect,
    });

    // ----------------------------------------------------------
    // WRONG PASSWORD
    // ----------------------------------------------------------

    if (!isPasswordCorrect) {
      console.log("");
      console.log("❌ LOGIN FAILED: PASSWORD MISMATCH");
      console.log("========================================");

      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // ----------------------------------------------------------
    // CREATE TOKENS
    // ----------------------------------------------------------

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // ----------------------------------------------------------
    // LOGIN SUCCESS
    // ----------------------------------------------------------

    console.log("");
    console.log("========================================");
    console.log("✅ LOGIN SUCCESS");
    console.log({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });
    console.log("========================================");

    res.status(200).json({
      success: true,
      message: "Login Successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },

      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error("");
    console.error("🔥 LOGIN ERROR:", err);
    console.error("========================================");

    next(err);
  }
};

// ============================================================
// REFRESH TOKEN
// ============================================================

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        message: "Refresh token required",
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const accessToken = signAccessToken(decoded.id);

    res.json({
      success: true,
      accessToken,
    });
  } catch (err) {
    console.error("REFRESH TOKEN ERROR:", err.message);

    res.status(401).json({
      message: "Invalid or expired refresh token",
    });
  }
};

// ============================================================
// GET CURRENT USER
// ============================================================

export const getMe = async (req, res) => {
  res.json({
    user: req.user,
  });
};
