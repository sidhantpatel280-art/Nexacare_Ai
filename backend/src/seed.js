import "dotenv/config";
import { connectDB } from "./config/db.js";
import mongoose from "mongoose";
import User from "./models/User.js";
import Doctor from "./models/Doctor.js";

const seed = async () => {
  await connectDB();

  await User.deleteMany({});
  await Doctor.deleteMany({});

  const admin = await User.create({
    name: "Admin",
    email: "admin@nexacare.ai",
    password: "Admin@12345",
    role: "admin"
  });

  const patient = await User.create({
    name: "Test Patient",
    email: "patient@nexacare.ai",
    password: "Patient@123",
    role: "patient",
    profile: {
      heightCm: 172,
      weightKg: 70,
      bloodGroup: "O+",
      allergies: ["Penicillin"],
      chronicConditions: [],
      lifestyle: { smoker: false, alcohol: false, exerciseFrequencyPerWeek: 3, avgSleepHours: 7 }
    }
  });

  const doctorUsers = await User.insertMany([
    { name: "Dr. Ananya Rao", email: "ananya.rao@nexacare.ai", password: "Doctor@123", role: "doctor" },
    { name: "Dr. Karthik Iyer", email: "karthik.iyer@nexacare.ai", password: "Doctor@123", role: "doctor" },
    { name: "Dr. Priya Nair", email: "priya.nair@nexacare.ai", password: "Doctor@123", role: "doctor" }
  ]);

  await Doctor.insertMany([
    {
      user: doctorUsers[0]._id,
      specialty: "Cardiologist",
      hospital: "Apollo Hospitals",
      city: "Chennai",
      languages: ["English", "Tamil"],
      experienceYears: 12,
      feeINR: 800,
      rating: 4.7,
      ratingCount: 210,
      isVerified: true,
      availability: [{ day: "Mon", slots: ["09:00", "09:30", "10:00"] }]
    },
    {
      user: doctorUsers[1]._id,
      specialty: "Dermatologist",
      hospital: "Fortis Malar",
      city: "Chennai",
      languages: ["English", "Hindi"],
      experienceYears: 8,
      feeINR: 600,
      rating: 4.4,
      ratingCount: 130,
      isVerified: true,
      availability: [{ day: "Tue", slots: ["11:00", "11:30"] }]
    },
    {
      user: doctorUsers[2]._id,
      specialty: "General Physician",
      hospital: "MIOT International",
      city: "Chennai",
      languages: ["English", "Tamil", "Telugu"],
      experienceYears: 15,
      feeINR: 500,
      rating: 4.8,
      ratingCount: 340,
      isVerified: true,
      availability: [{ day: "Wed", slots: ["16:00", "16:30", "17:00"] }]
    }
  ]);

  console.log("Seed complete.");
  console.log("Admin login: admin@nexacare.ai / Admin@12345");
  console.log("Patient login: patient@nexacare.ai / Patient@123");
  console.log("Doctor login: ananya.rao@nexacare.ai / Doctor@123");

  await mongoose.connection.close();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
