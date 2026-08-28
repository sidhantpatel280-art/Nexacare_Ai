import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/User.js";

const resetDoctor = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "doctor@nexacare.ai";
    const password = "Doctor@12345";

    const doctor = await User.findOne({ email });

    if (!doctor) {
      console.log("Doctor account not found:", email);
      await mongoose.disconnect();
      process.exit(1);
    }

    doctor.password = password;
    doctor.role = "doctor";
    doctor.isActive = true;

    await doctor.save();

    console.log("================================");
    console.log("DOCTOR PASSWORD RESET SUCCESS");
    console.log("================================");
    console.log("Name     :", doctor.name);
    console.log("Email    :", doctor.email);
    console.log("Password :", password);
    console.log("Role     :", doctor.role);
    console.log("Active   :", doctor.isActive);
    console.log("================================");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("DOCTOR RESET ERROR:", error);

    try {
      await mongoose.disconnect();
    } catch {}

    process.exit(1);
  }
};

resetDoctor();