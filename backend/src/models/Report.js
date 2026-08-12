import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalFileName: String,
    storedFileName: String,
    fileType: String,
    extractedText: String,
    reportTitle: String,
    patientName: String,
    reportDate: String,
    aiSummary: String,
    keyFindings: [String],
    abnormalValues: [
      {
        parameter: String,
        value: String,
        normalRange: String,
        severity: { type: String, enum: ["low", "moderate", "high"] },
        explanation: String
      }
    ],
    normalValues: [
      {
        parameter: String,
        value: String,
        normalRange: String
      }
    ],
    riskLevel: { type: String, enum: ["healthy", "low", "medium", "high"] },
    riskConfidence: Number,
    riskReasoning: String,
    recommendedNextSteps: String,
    healthScoreAtUpload: Number,
    errorMessage: String,
    status: { type: String, enum: ["processing", "completed", "failed"], default: "processing" }
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
