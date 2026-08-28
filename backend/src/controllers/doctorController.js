import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";

/* ============================================================
   SEARCH DOCTORS
============================================================ */

export const searchDoctors = async (req, res, next) => {
  try {
    const { specialty, city, language, minExperience, maxFee, minRating, q } =
      req.query;

    const filter = {};

    if (specialty) {
      filter.specialty = new RegExp(specialty, "i");
    }

    if (city) {
      filter.city = new RegExp(city, "i");
    }

    if (language) {
      filter.languages = new RegExp(language, "i");
    }

    if (minExperience) {
      filter.experienceYears = {
        $gte: Number(minExperience),
      };
    }

    if (maxFee) {
      filter.feeINR = {
        $lte: Number(maxFee),
      };
    }

    if (minRating) {
      filter.rating = {
        $gte: Number(minRating),
      };
    }

    if (q) {
      filter.$text = {
        $search: q,
      };
    }

    const doctors = await Doctor.find(filter)
      .populate("user", "name email")
      .sort({ rating: -1 });

    res.json({
      success: true,
      doctors,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET DOCTOR BY ID
============================================================ */

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate(
      "user",
      "name email",
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.json({
      success: true,
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   CREATE / UPDATE DOCTOR PROFILE
============================================================ */

export const upsertDoctorProfile = async (req, res, next) => {
  try {
    const payload = req.body;

    let doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (doctor) {
      Object.assign(doctor, payload);
    } else {
      doctor = new Doctor({
        ...payload,
        user: req.user._id,
      });
    }

    await doctor.save();

    await User.findByIdAndUpdate(req.user._id, {
      role: "doctor",
    });

    res.json({
      success: true,
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET MY DOCTOR PROFILE
============================================================ */

export const getMyDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    }).populate("user", "name email phone");

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    res.json({
      success: true,
      doctor,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET MY PATIENTS
   Doctor can see patients who have appointments
   with the logged-in doctor.

   UPDATED FOR ADVANCED PATIENT RECORDS
============================================================ */

export const getMyPatients = async (req, res, next) => {
  try {
    /* ========================================================
       FIND LOGGED-IN DOCTOR PROFILE
    ======================================================== */

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    /* ========================================================
       GET DOCTOR'S APPOINTMENTS

       We sort newest first so the first appointment we see
       for each patient is their latest appointment.
    ======================================================== */

    const appointments = await Appointment.find({
      doctor: doctor._id,
    })
      .populate(
        "patient",
        "name email phone dob gender profile emergencyContacts isVerified isActive",
      )
      .sort({
        date: -1,
      });

    /* ========================================================
       CREATE UNIQUE PATIENT RECORDS
    ======================================================== */

    const patientMap = new Map();

    for (const appointment of appointments) {
      if (!appointment.patient) {
        continue;
      }

      const patientId = appointment.patient._id.toString();

      /* ======================================================
         FIRST RECORD FOR PATIENT
      ====================================================== */

      if (!patientMap.has(patientId)) {
        const patient = appointment.patient;

        patientMap.set(patientId, {
          /* --------------------------------------------------
             BASIC INFORMATION
          -------------------------------------------------- */

          _id: patient._id,
          name: patient.name || "Patient",
          email: patient.email || "",
          phone: patient.phone || "",
          dob: patient.dob || null,
          gender: patient.gender || "",

          /* --------------------------------------------------
             MEDICAL PROFILE
          -------------------------------------------------- */

          profile: {
            heightCm: patient.profile?.heightCm ?? null,

            weightKg: patient.profile?.weightKg ?? null,

            bloodGroup: patient.profile?.bloodGroup || "",

            allergies: Array.isArray(patient.profile?.allergies)
              ? patient.profile.allergies
              : [],

            chronicConditions: Array.isArray(patient.profile?.chronicConditions)
              ? patient.profile.chronicConditions
              : [],

            lifestyle: {
              smoker: patient.profile?.lifestyle?.smoker ?? false,

              alcohol: patient.profile?.lifestyle?.alcohol ?? false,

              exerciseFrequencyPerWeek:
                patient.profile?.lifestyle?.exerciseFrequencyPerWeek ?? 0,

              avgSleepHours: patient.profile?.lifestyle?.avgSleepHours ?? 7,
            },
          },

          /* --------------------------------------------------
             EMERGENCY CONTACTS
          -------------------------------------------------- */

          emergencyContacts: Array.isArray(patient.emergencyContacts)
            ? patient.emergencyContacts
            : [],

          /* --------------------------------------------------
             ACCOUNT INFORMATION
          -------------------------------------------------- */

          isVerified: patient.isVerified ?? false,

          isActive: patient.isActive ?? true,

          /* --------------------------------------------------
             APPOINTMENT SUMMARY
          -------------------------------------------------- */

          appointmentCount: 1,

          lastAppointment: appointment.date || null,

          lastAppointmentStatus: appointment.status || "",
        });
      } else {
        /* ====================================================
           EXISTING PATIENT

           Since records are sorted newest → oldest, we only
           need to increase the appointment count here.
        ==================================================== */

        const existingPatient = patientMap.get(patientId);

        existingPatient.appointmentCount += 1;
      }
    }

    /* ========================================================
       CONVERT MAP TO ARRAY
    ======================================================== */

    const patients = Array.from(patientMap.values());

    /* ========================================================
       RESPONSE
    ======================================================== */

    return res.json({
      success: true,
      patients,
      total: patients.length,
    });
  } catch (err) {
    console.error("GET MY PATIENTS ERROR:", err);
    next(err);
  }
};
