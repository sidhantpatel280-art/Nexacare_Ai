import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Report from "../models/Report.js";
import Appointment from "../models/Appointment.js";
import ChatMessage from "../models/ChatMessage.js";

export const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalDoctors, totalReports, totalAppointments, totalChats, riskBreakdown] =
      await Promise.all([
        User.countDocuments({ role: "patient" }),
        Doctor.countDocuments(),
        Report.countDocuments(),
        Appointment.countDocuments(),
        ChatMessage.countDocuments({ role: "user" }),
        Report.aggregate([
          { $match: { status: "completed" } },
          { $group: { _id: "$riskLevel", count: { $sum: 1 } } }
        ])
      ]);

    res.json({
      totalUsers,
      totalDoctors,
      totalReports,
      totalAppointments,
      totalChats,
      riskBreakdown
    });
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

export const setUserActive = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const verifyDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};

export const listDoctorsForReview = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().populate("user", "name email");
    res.json({ doctors });
  } catch (err) {
    next(err);
  }
};
