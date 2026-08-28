import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/User.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@nexacare.ai";
    const password = "Admin@12345";

    let admin = await User.findOne({ email });

    if (admin) {
      admin.role = "admin";
      admin.isActive = true;
      admin.password = password;

      await admin.save();

      console.log("Existing user converted to admin.");
    } else {
      admin = await User.create({
        name: "NexaCare Admin",
        email,
        password,
        role: "admin",
        isActive: true,
      });

      console.log("Admin account created successfully.");
    }

    console.log("================================");
    console.log("Admin Email:", email);
    console.log("Admin Password:", password);
    console.log("Role:", admin.role);
    console.log("================================");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("ADMIN CREATION ERROR:", error);

    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdmin();