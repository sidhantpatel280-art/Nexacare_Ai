import Doctor from "../models/Doctor.js";
import User from "../models/User.js";

export const searchDoctors = async (req, res, next) => {
  try {
    const { specialty, city, language, minExperience, maxFee, minRating, q } = req.query;
    const filter = {};
    if (specialty) filter.specialty = new RegExp(specialty, "i");
    if (city) filter.city = new RegExp(city, "i");
    if (language) filter.languages = new RegExp(language, "i");
    if (minExperience) filter.experienceYears = { $gte: Number(minExperience) };
    if (maxFee) filter.feeINR = { $lte: Number(maxFee) };
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (q) filter.$text = { $search: q };

    const doctors = await Doctor.find(filter).populate("user", "name email").sort({ rating: -1 });
    res.json({ doctors });
  } catch (err) {
    next(err);
  }
};

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate("user", "name email");
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};

// Doctor self-service: create/update their professional profile
export const upsertDoctorProfile = async (req, res, next) => {
  try {
    const payload = req.body;
    let doctor = await Doctor.findOne({ user: req.user._id });
    if (doctor) {
      Object.assign(doctor, payload);
    } else {
      doctor = new Doctor({ ...payload, user: req.user._id });
    }
    await doctor.save();
    await User.findByIdAndUpdate(req.user._id, { role: "doctor" });
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};

export const getMyDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    res.json({ doctor });
  } catch (err) {
    next(err);
  }
};
