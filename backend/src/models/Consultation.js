import mongoose from "mongoose";

/* ============================================================
   CONSULTATION MESSAGE SCHEMA
============================================================ */

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    senderRole: {
      type: String,
      enum: ["patient", "doctor"],
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

/* ============================================================
   CONSULTATION SCHEMA
============================================================ */

const consultationSchema = new mongoose.Schema(
  {
    /* --------------------------------------------------------
       APPOINTMENT
    -------------------------------------------------------- */

    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },

    /* --------------------------------------------------------
       PATIENT
    -------------------------------------------------------- */

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* --------------------------------------------------------
       DOCTOR
    -------------------------------------------------------- */

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* --------------------------------------------------------
       CONSULTATION STATUS
    -------------------------------------------------------- */

    status: {
      type: String,
      enum: ["waiting", "active", "completed", "cancelled"],
      default: "waiting",
    },

    /* --------------------------------------------------------
       CHAT MESSAGES
    -------------------------------------------------------- */

    messages: {
      type: [messageSchema],
      default: [],
    },

    /* --------------------------------------------------------
       CONSULTATION TIMING
    -------------------------------------------------------- */

    startedAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Consultation", consultationSchema);
