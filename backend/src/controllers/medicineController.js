import Medicine from "../models/Medicine.js";

export const addMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create({ ...req.body, user: req.user._id });
    res.status(201).json({ medicine });
  } catch (err) {
    next(err);
  }
};

export const getMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find({ user: req.user._id, active: true }).sort({
      createdAt: -1
    });
    res.json({ medicines });
  } catch (err) {
    next(err);
  }
};

export const updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
};

export const deleteMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { active: false },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine removed" });
  } catch (err) {
    next(err);
  }
};
