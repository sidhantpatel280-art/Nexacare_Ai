import "dotenv/config";
import mongoose from "mongoose";

import { connectDB } from "./src/config/db.js";
import User from "./src/models/User.js";
import Doctor from "./src/models/Doctor.js";

const createDoctorProfile = async () => {
  try {
    await connectDB();

    const email = "doctor@nexacare.ai";

    // ==========================================================
    // FIND DOCTOR USER
    // ==========================================================

    const user = await User.findOne({
      email,
      role: "doctor",
    });

    if (!user) {
      console.log("❌ Doctor user not found");
      console.log("Email:", email);
      process.exit(1);
    }

    console.log("✅ Doctor user found:");
    console.log({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    });

    // ==========================================================
    // CHECK EXISTING PROFILE
    // ==========================================================

    const existingProfile = await Doctor.findOne({
      user: user._id,
    });

    if (existingProfile) {
      console.log("");
      console.log("⚠️ Doctor profile already exists:");
      console.log({
        id: existingProfile._id.toString(),
        specialty: existingProfile.specialty,
        city: existingProfile.city,
      });

      process.exit(0);
    }

    // ==========================================================
    // CREATE DOCTOR PROFILE
    // ==========================================================

    const doctor = await Doctor.create({
      user: user._id,

      specialty: "General Physician",

      hospital: "NexaCare Medical Center",

      city: "Chennai",

      languages: ["English", "Hindi", "Tamil"],

      experienceYears: 8,

      feeINR: 500,

      rating: 4.8,

      ratingCount: 124,

      bio: "Experienced general physician providing compassionate, patient-centered healthcare and preventive medical guidance.",

      isVerified: true,

      availability: [
        {
          day: "Mon",
          slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
        },
        {
          day: "Tue",
          slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
        },
        {
          day: "Wed",
          slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
        },
        {
          day: "Thu",
          slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
        },
        {
          day: "Fri",
          slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
        },
        {
          day: "Sat",
          slots: ["09:00", "09:30", "10:00"],
        },
      ],
    });

    console.log("");
    console.log("========================================");
    console.log("✅ DOCTOR PROFILE CREATED");
    console.log("========================================");

    console.log({
      doctorId: doctor._id.toString(),
      userId: doctor.user.toString(),
      specialty: doctor.specialty,
      hospital: doctor.hospital,
      city: doctor.city,
      experienceYears: doctor.experienceYears,
      feeINR: doctor.feeINR,
      rating: doctor.rating,
      verified: doctor.isVerified,
    });

    console.log("========================================");

    process.exit(0);
  } catch (error) {
    console.error("❌ CREATE DOCTOR PROFILE ERROR:");
    console.error(error);

    process.exit(1);
  }
};

createDoctorProfile();
