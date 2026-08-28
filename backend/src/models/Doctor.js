import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    specialty: { type: String, required: true, index: true },
    hospital: { type: String },
    city: { type: String, index: true },
    languages: [String],
    experienceYears: { type: Number, default: 0 },
    feeINR: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    bio: String,
    isVerified: { type: Boolean, default: false },
    availability: [
      {
        day: {
          type: String,
          enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        },
        slots: [String], // e.g. ["09:00", "09:30", "10:00"]
      },
    ],
  },
  { timestamps: true },
);

doctorSchema.index({ specialty: "text", hospital: "text", city: "text" });

export default mongoose.model("Doctor", doctorSchema);
