import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  });
};

// =========================
// REGISTER
// =========================

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    const existing = await User.findOne({ email });

    if (existing) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === "doctor" ? "patient" : role || "patient",
    });

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully",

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

// =========================
// LOGIN
// =========================

export const login = async (req, res, next) => {
  try {
    console.log("🔥 LOGIN CONTROLLER HIT");
    console.log("BODY:", req.body);
    console.log("JWT SECRET:", process.env.JWT_SECRET ? "FOUND" : "MISSING");
    console.log(
      "JWT REFRESH SECRET:",
      process.env.JWT_REFRESH_SECRET ? "FOUND" : "MISSING",
    );

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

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
    console.error("LOGIN ERROR:", err);
    next(err);
  }
};

// =========================
// REFRESH TOKEN
// =========================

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
    res.status(401).json({
      message: "Invalid or expired refresh token",
    });
  }
};

// =========================
// GET CURRENT USER
// =========================

export const getMe = async (req, res) => {
  res.json({
    user: req.user,
  });
};
