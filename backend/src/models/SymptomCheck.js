import mongoose from "mongoose";

const symptomCheckSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    symptoms: [String],
    durationDays: Number,
    severity: { type: String, enum: ["mild", "moderate", "severe"] },
    aiAssessment: {
      possibleConditions: [String],
      recommendedSpecialist: String,
      urgentCareAdvised: Boolean,
      nextSteps: String,
      disclaimer: {
        type: String,
        default: "This is not a medical diagnosis. Please consult a licensed physician."
      }
    }
  },
  { timestamps: true }
);

export default mongoose.model("SymptomCheck", symptomCheckSchema);
