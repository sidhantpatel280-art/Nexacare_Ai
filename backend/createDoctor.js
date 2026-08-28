import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./src/models/User.js";
import { connectDB } from "./src/config/db.js";

const createDoctor = async () => {
  try {
    await connectDB();

    const email = "doctor@nexacare.ai";
    const password = "Doctor@12345";

    const existingDoctor = await User.findOne({ email });

    if (existingDoctor) {
      console.log("⚠️ Doctor already exists:");
      console.log({
        id: existingDoctor._id.toString(),
        email: existingDoctor.email,
        role: existingDoctor.role,
        isActive: existingDoctor.isActive,
      });

      process.exit(0);
    }

    const doctor = await User.create({
      name: "Dr. NexaCare",
      email,
      password,
      role: "doctor",
      isVerified: true,
      isActive: true,
    });

    console.log("");
    console.log("========================================");
    console.log("✅ DOCTOR CREATED SUCCESSFULLY");
    console.log("========================================");

    console.log({
      id: doctor._id.toString(),
      name: doctor.name,
      email: doctor.email,
      role: doctor.role,
      isActive: doctor.isActive,
      isVerified: doctor.isVerified,
    });

    console.log("========================================");
    console.log("Email: doctor@nexacare.ai");
    console.log("Password: Doctor@12345");
    console.log("========================================");

    process.exit(0);
  } catch (error) {
    console.error("❌ CREATE DOCTOR ERROR:", error);
    process.exit(1);
  }
};

createDoctor();
