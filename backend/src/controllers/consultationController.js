import Consultation from "../models/Consultation.js";
import Appointment from "../models/Appointment.js";

/* ============================================================
   START CONSULTATION
   Doctor starts a consultation for an appointment
============================================================ */

export const startConsultation = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    /* --------------------------------------------------------
       Find appointment
    -------------------------------------------------------- */

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    /* --------------------------------------------------------
       Only the assigned doctor can start consultation
    -------------------------------------------------------- */

    const doctorId =
      appointment.doctor?._id?.toString() || appointment.doctor?.toString();

    if (doctorId !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not the doctor assigned to this appointment",
      });
    }

    /* --------------------------------------------------------
       Check appointment status
    -------------------------------------------------------- */

    if (appointment.status === "cancelled") {
      return res.status(400).json({
        message: "Cancelled appointment cannot start consultation",
      });
    }

    /* --------------------------------------------------------
       Check existing consultation
    -------------------------------------------------------- */

    let consultation = await Consultation.findOne({
      appointment: appointmentId,
    });

    /* --------------------------------------------------------
       Create consultation if it does not exist
    -------------------------------------------------------- */

    if (!consultation) {
      consultation = await Consultation.create({
        appointment: appointmentId,
        patient: appointment.patient,
        doctor: appointment.doctor,
        status: "active",
        startedAt: new Date(),
      });
    } else {
      /* ------------------------------------------------------
         Resume existing waiting consultation
      ------------------------------------------------------ */

      consultation.status = "active";

      if (!consultation.startedAt) {
        consultation.startedAt = new Date();
      }

      await consultation.save();
    }

    /* --------------------------------------------------------
       Update appointment status
    -------------------------------------------------------- */

    if (appointment.status !== "completed") {
      appointment.status = "in-progress";
      await appointment.save();
    }

    /* --------------------------------------------------------
       Populate response
    -------------------------------------------------------- */

    await consultation.populate([
      {
        path: "patient",
        select: "name email phone",
      },
      {
        path: "doctor",
        select: "name email phone",
      },
      {
        path: "appointment",
      },
    ]);

    res.json({
      success: true,
      message: "Consultation started successfully",
      consultation,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET CONSULTATION
   Patient or assigned doctor can view consultation
============================================================ */

export const getConsultation = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    const consultation = await Consultation.findOne({
      appointment: appointmentId,
    }).populate([
      {
        path: "patient",
        select: "name email phone",
      },
      {
        path: "doctor",
        select: "name email phone",
      },
      {
        path: "appointment",
      },
      {
        path: "messages.sender",
        select: "name email role",
      },
    ]);

    if (!consultation) {
      return res.status(404).json({
        message: "Consultation not found",
      });
    }

    /* --------------------------------------------------------
       Security:
       Only patient or doctor belonging to consultation
    -------------------------------------------------------- */

    const userId = req.user._id.toString();

    const patientId = consultation.patient._id.toString();

    const doctorId = consultation.doctor._id.toString();

    if (userId !== patientId && userId !== doctorId) {
      return res.status(403).json({
        message: "You do not have access to this consultation",
      });
    }

    res.json({
      success: true,
      consultation,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   SEND MESSAGE
   Patient and doctor can send messages
============================================================ */

export const sendMessage = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    const { message } = req.body;

    /* --------------------------------------------------------
       Validate message
    -------------------------------------------------------- */

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    /* --------------------------------------------------------
       Find consultation
    -------------------------------------------------------- */

    const consultation = await Consultation.findOne({
      appointment: appointmentId,
    });

    if (!consultation) {
      return res.status(404).json({
        message: "Consultation not found",
      });
    }

    /* --------------------------------------------------------
       Only consultation participants can send messages
    -------------------------------------------------------- */

    const userId = req.user._id.toString();

    const patientId = consultation.patient.toString();

    const doctorId = consultation.doctor.toString();

    if (userId !== patientId && userId !== doctorId) {
      return res.status(403).json({
        message: "You do not have access to this consultation",
      });
    }

    /* --------------------------------------------------------
       Consultation must be active
    -------------------------------------------------------- */

    if (consultation.status !== "active") {
      return res.status(400).json({
        message: "Consultation is not active",
      });
    }

    /* --------------------------------------------------------
       Add message
    -------------------------------------------------------- */

    consultation.messages.push({
      sender: req.user._id,
      senderRole: req.user.role,
      message: message.trim(),
    });

    await consultation.save();

    /* --------------------------------------------------------
       Return latest message
    -------------------------------------------------------- */

    const latestMessage =
      consultation.messages[consultation.messages.length - 1];

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: latestMessage,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   END CONSULTATION
   Doctor ends consultation
============================================================ */

export const endConsultation = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    /* --------------------------------------------------------
       Find consultation
    -------------------------------------------------------- */

    const consultation = await Consultation.findOne({
      appointment: appointmentId,
    });

    if (!consultation) {
      return res.status(404).json({
        message: "Consultation not found",
      });
    }

    /* --------------------------------------------------------
       Only assigned doctor can end consultation
    -------------------------------------------------------- */

    const doctorId = consultation.doctor.toString();

    if (doctorId !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the assigned doctor can end consultation",
      });
    }

    /* --------------------------------------------------------
       Check status
    -------------------------------------------------------- */

    if (consultation.status === "completed") {
      return res.status(400).json({
        message: "Consultation is already completed",
      });
    }

    /* --------------------------------------------------------
       Complete consultation
    -------------------------------------------------------- */

    consultation.status = "completed";
    consultation.endedAt = new Date();

    await consultation.save();

    /* --------------------------------------------------------
       Update appointment
    -------------------------------------------------------- */

    const appointment = await Appointment.findById(appointmentId);

    if (appointment) {
      appointment.status = "completed";
      await appointment.save();
    }

    res.json({
      success: true,
      message: "Consultation completed successfully",
      consultation,
    });
  } catch (err) {
    next(err);
  }
};
