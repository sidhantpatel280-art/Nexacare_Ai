import SymptomCheck from "../models/SymptomCheck.js";
import { assessSymptoms } from "../services/aiService.js";

export const checkSymptoms = async (req, res, next) => {
  try {
    const { symptoms, durationDays, severity } = req.body;
    if (!symptoms?.length) return res.status(400).json({ message: "At least one symptom is required" });

    const aiAssessment = await assessSymptoms({ symptoms, durationDays, severity });

    const record = await SymptomCheck.create({
      user: req.user._id,
      symptoms,
      durationDays,
      severity,
      aiAssessment
    });

    res.status(201).json({ result: record });
  } catch (err) {
    next(err);
  }
};

export const getSymptomHistory = async (req, res, next) => {
  try {
    const history = await SymptomCheck.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ history });
  } catch (err) {
    next(err);
  }
};
