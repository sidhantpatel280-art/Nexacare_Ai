import User from "../models/User.js";
import Report from "../models/Report.js";
import { calculateHealthScore, scoreToRiskLevel } from "../utils/healthScore.js";
import { suggestDietNotes } from "../services/aiService.js";

export const getDashboard = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const latestReport = await Report.findOne({ user: user._id, status: "completed" }).sort({
      createdAt: -1
    });

    const { score, reasons } = calculateHealthScore(user, latestReport);
    const riskLevel = scoreToRiskLevel(score);

    res.json({
      healthScore: score,
      riskLevel,
      reasons,
      bmi: user.getBMI(),
      profile: user.profile,
      latestReport: latestReport
        ? {
            id: latestReport._id,
            summary: latestReport.aiSummary,
            riskLevel: latestReport.riskLevel,
            createdAt: latestReport.createdAt
          }
        : null
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { profile, emergencyContacts, phone, dob, gender } = req.body;
    const user = await User.findById(req.user._id);
    if (profile) user.profile = { ...user.profile.toObject(), ...profile };
    if (emergencyContacts) user.emergencyContacts = emergencyContacts;
    if (phone) user.phone = phone;
    if (dob) user.dob = dob;
    if (gender) user.gender = gender;
    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const getDietSuggestions = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const notes = await suggestDietNotes({
      chronicConditions: user.profile?.chronicConditions,
      allergies: user.profile?.allergies,
      bmi: user.getBMI()
    });
    res.json({ notes });
  } catch (err) {
    next(err);
  }
};
