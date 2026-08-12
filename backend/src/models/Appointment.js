import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: Date, required: true },
    slot: { type: String, required: true },
    mode: { type: String, enum: ["video", "audio", "chat", "in_person"], default: "video" },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled", "rescheduled", "no_show"],
      default: "scheduled"
    },
    reasonForVisit: String,
    notes: String,
    prescription: {
      medicines: [
        {
          name: String,
          dosage: String,
          frequency: String,
          durationDays: Number
        }
      ],
      advice: String,
      issuedAt: Date
    },
    followUpDate: Date
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", appointmentSchema);
