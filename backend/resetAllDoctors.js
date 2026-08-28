import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/User.js";

const resetAllDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const doctors = await User.find({ role: "doctor" });

    if (doctors.length === 0) {
      console.log("No doctor users found.");
      await mongoose.disconnect();
      process.exit(0);
    }

    console.log("\n================================");
    console.log("DOCTOR ACCOUNTS UPDATED");
    console.log("================================");

    for (const doctor of doctors) {
      doctor.role = "doctor";
      doctor.isActive = true;

      // Development/testing password
      doctor.password = "Doctor@12345";

      await doctor.save();

      console.log("\nName     :", doctor.name);
      console.log("Email    :", doctor.email);
      console.log("Password : Doctor@12345");
      console.log("Role     :", doctor.role);
      console.log("Active   :", doctor.isActive);
      console.log("--------------------------------");
    }

    console.log("\nAll doctor accounts are ready for login.");
    console.log("================================\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("RESET ALL DOCTORS ERROR:", error);

    await mongoose.disconnect();
    process.exit(1);
  }
};

resetAllDoctors();