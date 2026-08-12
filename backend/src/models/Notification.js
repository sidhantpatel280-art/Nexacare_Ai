import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["appointment", "medicine", "report", "system", "follow_up"],
      default: "system"
    },
    title: { type: String, required: true },
    message: String,
    read: { type: Boolean, default: false },
    relatedId: mongoose.Schema.Types.ObjectId
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
