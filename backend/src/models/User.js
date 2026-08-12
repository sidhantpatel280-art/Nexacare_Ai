import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["patient", "doctor", "admin"], default: "patient" },
    phone: { type: String },
    dob: { type: Date },
    gender: { type: String, enum: ["male", "female", "other", "prefer_not_to_say"] },
    profile: {
      heightCm: Number,
      weightKg: Number,
      bloodGroup: String,
      allergies: [String],
      chronicConditions: [String],
      lifestyle: {
        smoker: { type: Boolean, default: false },
        alcohol: { type: Boolean, default: false },
        exerciseFrequencyPerWeek: { type: Number, default: 0 },
        avgSleepHours: { type: Number, default: 7 }
      }
    },
    emergencyContacts: [
      {
        name: String,
        phone: String,
        relation: String
      }
    ],
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Simple, explainable BMI calc used by the health-score utility
userSchema.methods.getBMI = function () {
  const { heightCm, weightKg } = this.profile || {};
  if (!heightCm || !weightKg) return null;
  const heightM = heightCm / 100;
  return +(weightKg / (heightM * heightM)).toFixed(1);
};

export default mongoose.model("User", userSchema);
