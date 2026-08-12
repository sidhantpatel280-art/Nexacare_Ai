import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    dosage: String,
    frequency: String, // e.g. "twice_daily"
    times: [String], // e.g. ["08:00", "20:00"]
    startDate: Date,
    endDate: Date,
    refillReminderDays: { type: Number, default: 3 },
    quantityRemaining: Number,
    prescribedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Medicine", medicineSchema);
