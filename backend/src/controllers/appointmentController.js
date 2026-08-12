import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Notification from "../models/Notification.js";

export const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, slot, mode, reasonForVisit } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const clash = await Appointment.findOne({
      doctor: doctorId,
      date,
      slot,
      status: { $in: ["scheduled", "rescheduled"] }
    });
    if (clash) return res.status(409).json({ message: "That slot is already booked" });

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date,
      slot,
      mode,
      reasonForVisit
    });

    await Notification.create({
      user: req.user._id,
      type: "appointment",
      title: "Appointment booked",
      message: `Your appointment with Dr. is confirmed for ${date} at ${slot}.`,
      relatedId: appointment._id
    });

    res.status(201).json({ appointment });
  } catch (err) {
    next(err);
  }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "doctor"
        ? { doctor: (await Doctor.findOne({ user: req.user._id }))?._id }
        : { patient: req.user._id };

    const appointments = await Appointment.find(filter)
      .populate("doctor")
      .populate("patient", "name email")
      .sort({ date: -1 });
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, date, slot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    if (status) appointment.status = status;
    if (date) appointment.date = date;
    if (slot) appointment.slot = slot;
    await appointment.save();

    res.json({ appointment });
  } catch (err) {
    next(err);
  }
};

export const addPrescription = async (req, res, next) => {
  try {
    const { medicines, advice, followUpDate } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    appointment.prescription = { medicines, advice, issuedAt: new Date() };
    if (followUpDate) appointment.followUpDate = followUpDate;
    appointment.status = "completed";
    await appointment.save();

    res.json({ appointment });
  } catch (err) {
    next(err);
  }
};
