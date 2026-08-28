import "dotenv/config";
import mongoose from "mongoose";

import Doctor from "./src/models/Doctor.js";
import User from "./src/models/User.js";

const findDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const doctors = await Doctor.find()
      .populate("user", "name email role isActive");

    console.log("\n================================");
    console.log("EXISTING DOCTORS");
    console.log("================================\n");

    if (doctors.length === 0) {
      console.log("No doctor profiles found.");
    } else {
      doctors.forEach((doctor, index) => {
        console.log(`Doctor ${index + 1}`);
        console.log("Doctor ID :", doctor._id);
        console.log("Name      :", doctor.user?.name);
        console.log("Email     :", doctor.user?.email);
        console.log("Role      :", doctor.user?.role);
        console.log("Active    :", doctor.user?.isActive);
        console.log("Specialty :", doctor.specialty);
        console.log("--------------------------------");
      });
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("FIND DOCTORS ERROR:", error);

    await mongoose.disconnect();
    process.exit(1);
  }
};

findDoctors();