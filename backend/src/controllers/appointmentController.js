import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Notification from "../models/Notification.js";

/* ============================================================
   BOOK APPOINTMENT
============================================================ */

export const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, slot, mode, reasonForVisit } = req.body;

    /* ==========================================================
       ONLY PATIENTS CAN BOOK
    ========================================================== */

    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can book appointments",
      });
    }

    /* ==========================================================
       VALIDATION
    ========================================================== */

    if (!doctorId || !date || !slot) {
      return res.status(400).json({
        message: "Doctor, date, and slot are required",
      });
    }

    /* ==========================================================
       FIND DOCTOR
    ========================================================== */

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    /* ==========================================================
       DATE VALIDATION
    ========================================================== */

    const selectedDate = new Date(date);

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid appointment date",
      });
    }

    /* ==========================================================
       DOCTOR AVAILABILITY
    ========================================================== */

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const selectedDay = dayNames[selectedDate.getUTCDay()];

    const dayAvailability = doctor.availability?.find(
      (item) => item.day === selectedDay,
    );

    if (!dayAvailability) {
      return res.status(409).json({
        message: `Doctor is not available on ${selectedDay}`,
      });
    }

    if (!dayAvailability.slots.includes(slot)) {
      return res.status(409).json({
        message: `The selected slot ${slot} is not available on ${selectedDay}`,
      });
    }

    /* ==========================================================
       DOUBLE BOOKING CHECK
    ========================================================== */

    const clash = await Appointment.findOne({
      doctor: doctorId,
      date: selectedDate,
      slot,
      status: {
        $in: ["scheduled", "rescheduled"],
      },
    });

    if (clash) {
      return res.status(409).json({
        message: "That slot is already booked",
      });
    }

    /* ==========================================================
       CREATE APPOINTMENT
    ========================================================== */

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date: selectedDate,
      slot,
      mode,
      reasonForVisit,
    });

    /* ==========================================================
       NOTIFICATIONS
    ========================================================== */

    try {
      /* --------------------------------------------------------
         PATIENT NOTIFICATION
      -------------------------------------------------------- */

      await Notification.create({
        user: req.user._id,
        type: "appointment",
        title: "Appointment booked",
        message: `Your appointment is confirmed for ${date} at ${slot}.`,
        relatedId: appointment._id,
      });

      /* --------------------------------------------------------
         DOCTOR NOTIFICATION
      -------------------------------------------------------- */

      if (doctor.user) {
        await Notification.create({
          user: doctor.user,
          type: "appointment",
          title: "New appointment booked",
          message: `New appointment booked by ${
            req.user.name || "a patient"
          } for ${date} at ${slot}.`,
          relatedId: appointment._id,
        });

        console.log("DOCTOR NOTIFICATION CREATED:", {
          doctorUserId: doctor.user.toString(),
          appointmentId: appointment._id.toString(),
        });
      } else {
        console.warn(
          "DOCTOR NOTIFICATION SKIPPED: Doctor profile has no user reference",
        );
      }
    } catch (notificationError) {
      console.error("NOTIFICATION CREATION ERROR:", notificationError);

      // Appointment remains successful even if notification fails.
    }

    return res.status(201).json({
      success: true,
      appointment,
    });
  } catch (err) {
    console.error("BOOK APPOINTMENT ERROR:", err);
    next(err);
  }
};

/* ============================================================
   GET MY APPOINTMENTS

   DOCTOR:
   Returns only appointments belonging to the logged-in doctor.

   PATIENT:
   Returns only appointments belonging to the logged-in patient.

   SECURITY:
   Doctor password and other sensitive fields are explicitly
   excluded from the populated response.
============================================================ */

export const getMyAppointments = async (req, res, next) => {
  try {
    let filter = {};

    /* ==========================================================
       DOCTOR
    ========================================================== */

    if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
      });

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor profile not found",
        });
      }

      filter = {
        doctor: doctor._id,
      };
    } else if (req.user.role === "patient") {

    /* ==========================================================
       PATIENT
    ========================================================== */
      filter = {
        patient: req.user._id,
      };
    } else {

    /* ==========================================================
       UNKNOWN ROLE
    ========================================================== */
      return res.status(403).json({
        message: "This account cannot access appointments",
      });
    }

    /* ==========================================================
       DEBUG
    ========================================================== */

    console.log("GET MY APPOINTMENTS:", {
      userId: req.user._id.toString(),
      role: req.user.role,
      filter,
    });

    /* ==========================================================
       FETCH APPOINTMENTS

       SECURITY FIX:
       Do NOT populate the entire Doctor document.

       We explicitly select only fields required by the UI
       and exclude password / internal fields.

       Nested user is populated with only name and email.
    ========================================================== */

    const appointments = await Appointment.find(filter)
      .populate({
        path: "doctor",
        select: "-password -__v",
        populate: {
          path: "user",
          select: "name email",
        },
      })
      .populate("patient", "name email")
      .sort({
        date: -1,
        slot: 1,
      });

    /* ==========================================================
       EXTRA SECURITY SANITIZATION

       This protects the response even if the Doctor schema
       changes later and a sensitive password-like field gets
       added to the populated object.
    ========================================================== */

    const safeAppointments = appointments.map((appointment) => {
      const item = appointment.toObject();

      if (item.doctor) {
        delete item.doctor.password;
        delete item.doctor.passwordHash;
        delete item.doctor.salt;
        delete item.doctor.__v;

        if (item.doctor.user) {
          delete item.doctor.user.password;
          delete item.doctor.user.passwordHash;
          delete item.doctor.user.salt;
          delete item.doctor.user.__v;
        }
      }

      if (item.patient) {
        delete item.patient.password;
        delete item.patient.passwordHash;
        delete item.patient.salt;
        delete item.patient.__v;
      }

      return item;
    });

    /* ==========================================================
       RESPONSE
    ========================================================== */

    console.log(
      `APPOINTMENTS FOUND FOR ${req.user.email}:`,
      safeAppointments.length,
    );

    return res.json({
      success: true,
      appointments: safeAppointments,
    });
  } catch (err) {
    console.error("GET APPOINTMENTS ERROR:", err);

    next(err);
  }
};

/* ============================================================
   UPDATE APPOINTMENT STATUS

   PATIENT:
   - cancel only

   DOCTOR:
   - complete
   - cancel
   - reschedule
   - no-show
============================================================ */

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, date, slot } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    /* ==========================================================
       DEBUG
    ========================================================== */

    console.log("================================");
    console.log("APPOINTMENT UPDATE");

    console.log("User:", {
      id: req.user?._id?.toString(),
      name: req.user?.name,
      email: req.user?.email,
      role: req.user?.role,
    });

    console.log("Appointment:", appointment._id.toString());

    console.log("Requested status:", status);

    console.log("Requested date:", date);

    console.log("Requested slot:", slot);

    console.log("================================");

    /* ==========================================================
       PATIENT
    ========================================================== */

    if (req.user.role === "patient") {
      if (appointment.patient.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You can only manage your own appointments",
        });
      }

      /* Patient can ONLY cancel */

      if (status !== "cancelled") {
        return res.status(403).json({
          message: "Patients can only cancel their appointments",
        });
      }

      appointment.status = "cancelled";

      await appointment.save();

      /* ========================================================
         NOTIFY DOCTOR
      ======================================================== */

      try {
        const doctor = await Doctor.findById(appointment.doctor);

        if (doctor?.user) {
          await Notification.create({
            user: doctor.user,
            type: "appointment",
            title: "Appointment cancelled",
            message: `${
              req.user.name || "A patient"
            } cancelled the appointment scheduled for ${
              appointment.date
            } at ${appointment.slot}.`,
            relatedId: appointment._id,
          });

          console.log("DOCTOR CANCELLATION NOTIFICATION CREATED");
        }
      } catch (notificationError) {
        console.error(
          "DOCTOR CANCELLATION NOTIFICATION ERROR:",
          notificationError,
        );
      }

      return res.json({
        success: true,
        message: "Appointment cancelled successfully",
        appointment,
      });
    }

    /* ==========================================================
       DOCTOR
    ========================================================== */

    if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
      });

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor profile not found",
        });
      }

      console.log("DOCTOR PROFILE:", {
        id: doctor._id.toString(),
        specialty: doctor.specialty,
      });

      /* ========================================================
         APPOINTMENT OWNERSHIP
      ======================================================== */

      if (appointment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({
          message: "You can only manage your own appointments",
        });
      }

      /* ========================================================
         RESCHEDULE
      ======================================================== */

      if (date || slot) {
        if (!date || !slot) {
          return res.status(400).json({
            message: "Both date and slot are required for rescheduling",
          });
        }

        const newDate = new Date(date);

        if (Number.isNaN(newDate.getTime())) {
          return res.status(400).json({
            message: "Invalid rescheduled date",
          });
        }

        /* ======================================================
           DAY
        ====================================================== */

        const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        const selectedDay = dayNames[newDate.getUTCDay()];

        console.log("RESCHEDULE DAY:", selectedDay);

        console.log("RESCHEDULE SLOT:", slot);

        /* ======================================================
           CHECK DOCTOR AVAILABILITY
        ====================================================== */

        const dayAvailability = doctor.availability?.find(
          (item) => item.day === selectedDay,
        );

        if (!dayAvailability) {
          return res.status(409).json({
            message: `Doctor is not available on ${selectedDay}`,
          });
        }

        if (!dayAvailability.slots.includes(slot)) {
          return res.status(409).json({
            message: `The selected slot ${slot} is not available on ${selectedDay}`,
          });
        }

        /* ======================================================
           DOUBLE BOOKING
        ====================================================== */

        const clash = await Appointment.findOne({
          _id: {
            $ne: appointment._id,
          },
          doctor: doctor._id,
          date: newDate,
          slot,
          status: {
            $in: ["scheduled", "rescheduled"],
          },
        });

        if (clash) {
          return res.status(409).json({
            message: "That slot is already booked",
          });
        }

        /* ======================================================
           SAVE RESCHEDULE
        ====================================================== */

        appointment.date = newDate;
        appointment.slot = slot;
        appointment.status = "rescheduled";

        await appointment.save();

        console.log("APPOINTMENT RESCHEDULED SUCCESSFULLY");

        /* ======================================================
           NOTIFY PATIENT
        ====================================================== */

        try {
          await Notification.create({
            user: appointment.patient,
            type: "appointment",
            title: "Appointment rescheduled",
            message: `Your appointment has been rescheduled to ${date} at ${slot}.`,
            relatedId: appointment._id,
          });

          console.log("PATIENT RESCHEDULE NOTIFICATION CREATED");
        } catch (notificationError) {
          console.error(
            "PATIENT RESCHEDULE NOTIFICATION ERROR:",
            notificationError,
          );
        }

        return res.json({
          success: true,
          message: "Appointment rescheduled successfully",
          appointment,
        });
      }

      /* ========================================================
         NORMAL STATUS UPDATE
      ======================================================== */

      const allowedDoctorStatuses = [
        "scheduled",
        "completed",
        "cancelled",
        "rescheduled",
        "no_show",
      ];

      if (status && !allowedDoctorStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid appointment status",
        });
      }

      if (!status) {
        return res.status(400).json({
          message: "Appointment status is required",
        });
      }

      appointment.status = status;

      await appointment.save();

      console.log("APPOINTMENT STATUS UPDATED:", status);

      /* ======================================================
         NOTIFY PATIENT
      ====================================================== */

      try {
        let notificationTitle = "";
        let notificationMessage = "";

        switch (status) {
          case "scheduled":
            notificationTitle = "Appointment scheduled";

            notificationMessage = `Your appointment has been scheduled for ${appointment.date} at ${appointment.slot}.`;
            break;

          case "completed":
            notificationTitle = "Appointment completed";

            notificationMessage =
              "Your appointment with the doctor has been completed.";
            break;

          case "cancelled":
            notificationTitle = "Appointment cancelled";

            notificationMessage = `Your appointment scheduled for ${appointment.date} at ${appointment.slot} has been cancelled by the doctor.`;
            break;

          case "rescheduled":
            notificationTitle = "Appointment rescheduled";

            notificationMessage = "Your appointment has been rescheduled.";
            break;

          case "no_show":
            notificationTitle = "Appointment marked as no-show";

            notificationMessage =
              "Your appointment has been marked as no-show.";
            break;

          default:
            notificationTitle = "Appointment updated";

            notificationMessage = `Your appointment status has been updated to ${status}.`;
        }

        await Notification.create({
          user: appointment.patient,
          type: "appointment",
          title: notificationTitle,
          message: notificationMessage,
          relatedId: appointment._id,
        });

        console.log("PATIENT STATUS NOTIFICATION CREATED:", status);
      } catch (notificationError) {
        console.error("PATIENT STATUS NOTIFICATION ERROR:", notificationError);
      }

      return res.json({
        success: true,
        message: "Appointment status updated successfully",
        appointment,
      });
    }

    /* ==========================================================
       UNKNOWN ROLE
    ========================================================== */

    return res.status(403).json({
      message: "Your account does not have permission to manage appointments",
    });
  } catch (err) {
    console.error("UPDATE APPOINTMENT ERROR:", err);

    next(err);
  }
};

/* ============================================================
   ADD PRESCRIPTION
============================================================ */

export const addPrescription = async (req, res, next) => {
  try {
    const { medicines, advice, followUpDate } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    /* ==========================================================
       ONLY DOCTOR
    ========================================================== */

    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can add prescriptions",
      });
    }

    /* ==========================================================
       FIND DOCTOR PROFILE
    ========================================================== */

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    /* ==========================================================
       DEBUG
    ========================================================== */

    console.log("================================");
    console.log("ADD PRESCRIPTION");

    console.log("Doctor:", {
      id: req.user?._id?.toString(),
      name: req.user?.name,
      email: req.user?.email,
      role: req.user?.role,
    });

    console.log("Appointment:", appointment._id.toString());

    console.log("Doctor Profile:", doctor._id.toString());

    console.log("Medicines:", medicines);

    console.log("Advice:", advice);

    console.log("Follow Up Date:", followUpDate);

    console.log("================================");

    /* ==========================================================
       CHECK APPOINTMENT OWNERSHIP
    ========================================================== */

    if (appointment.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        message: "You can only prescribe for your own patients",
      });
    }

    /* ==========================================================
       VALIDATE MEDICINES
    ========================================================== */

    if (!Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({
        message: "At least one medicine is required",
      });
    }

    /* ==========================================================
       SAVE PRESCRIPTION
    ========================================================== */

    appointment.prescription = {
      medicines,
      advice: advice || "",
      issuedAt: new Date(),
    };

    /* ==========================================================
       FOLLOW-UP DATE
    ========================================================== */

    if (followUpDate) {
      appointment.followUpDate = followUpDate;
    }

    /* ==========================================================
       COMPLETE APPOINTMENT
    ========================================================== */

    appointment.status = "completed";

    await appointment.save();

    console.log("PRESCRIPTION SAVED SUCCESSFULLY");

    /* ==========================================================
       NOTIFY PATIENT
    ========================================================== */

    try {
      await Notification.create({
        user: appointment.patient,
        type: "appointment",
        title: "Prescription added",
        message:
          "The doctor has completed your consultation and added a prescription.",
        relatedId: appointment._id,
      });

      console.log("PATIENT PRESCRIPTION NOTIFICATION CREATED");
    } catch (notificationError) {
      console.error(
        "PATIENT PRESCRIPTION NOTIFICATION ERROR:",
        notificationError,
      );
    }

    /* ==========================================================
       RESPONSE
    ========================================================== */

    return res.status(200).json({
      success: true,
      message: "Prescription added successfully",
      appointment,
    });
  } catch (err) {
    console.error("ADD PRESCRIPTION ERROR:", err);

    next(err);
  }
};

/* ============================================================
   DELETE APPOINTMENT
   ADMIN ONLY
============================================================ */

export const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    const appointmentId = appointment._id;

    await appointment.deleteOne();

    return res.json({
      success: true,
      message: "Appointment deleted successfully",
      appointmentId,
    });
  } catch (err) {
    console.error("DELETE APPOINTMENT ERROR:", err);

    next(err);
  }
};
