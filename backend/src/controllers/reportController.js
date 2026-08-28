import fs from "fs";
import mongoose from "mongoose";

import Report from "../models/Report.js";
import Notification from "../models/Notification.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";

import { extractTextFromFile } from "../services/ocrService.js";
import { analyzeReportText, analyzeReportFile } from "../services/aiService.js";

/* ============================================================
   UPLOAD REPORT
============================================================ */

export const uploadReport = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    /* ========================================================
       CREATE PROCESSING REPORT
    ======================================================== */

    const report = await Report.create({
      user: req.user._id,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,
      fileType: req.file.mimetype,
      status: "processing",
    });

    /*
     * Respond immediately with the processing record.
     * AI/OCR analysis continues asynchronously.
     */

    res.status(202).json({
      report,
    });

    try {
      /* ======================================================
         EXTRACT TEXT
      ====================================================== */

      const text = await extractTextFromFile(req.file.path);

      let analysis;

      /* ======================================================
         TEXT-BASED ANALYSIS
      ====================================================== */

      if (text && text.trim().length > 20) {
        console.log("Report Analysis: Using extracted text analysis...");

        analysis = await analyzeReportText(text);

        report.extractedText = text;
      } else {

      /* ======================================================
         MULTIMODAL FILE ANALYSIS
      ====================================================== */
        console.log(
          "Report Analysis: Text sparse or scanned document. " +
            "Using Gemini direct multimodal file analysis...",
        );

        analysis = await analyzeReportFile(req.file.path, req.file.mimetype);

        report.extractedText = text || "[Multimodal File Analysis]";
      }

      /* ======================================================
         SAVE AI ANALYSIS
      ====================================================== */

      report.reportTitle = analysis.reportTitle || "Medical Test Report";

      report.patientName = analysis.patientName || undefined;

      report.reportDate = analysis.reportDate || undefined;

      report.aiSummary = analysis.summary || "";

      report.keyFindings = analysis.keyFindings || [];

      report.abnormalValues = analysis.abnormalValues || [];

      report.normalValues = analysis.normalValues || [];

      report.riskLevel = analysis.riskLevel || "healthy";

      report.riskConfidence = analysis.riskConfidence ?? 80;

      report.riskReasoning = analysis.riskReasoning || "";

      report.recommendedNextSteps = analysis.recommendedNextSteps || "";

      report.status = "completed";

      report.errorMessage = undefined;

      await report.save();

      /* ======================================================
         REPORT NOTIFICATION
      ====================================================== */

      await Notification.create({
        user: req.user._id,
        type: "report",
        title: "Report analysis complete",
        message: `Your report "${report.originalFileName}" has been analyzed.`,
        relatedId: report._id,
      });
    } catch (analysisErr) {
      console.error("Report analysis failed:", analysisErr.message);

      report.status = "failed";

      report.errorMessage = analysisErr.message || "Failed to analyze report";

      report.aiSummary = `Report analysis failed: ${
        analysisErr.message || "Unknown error"
      }`;

      await report.save();
    }
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET MY REPORTS

   Logged-in patient can see only their own reports.
============================================================ */

export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({
      user: req.user._id,
    }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      reports,
      total: reports.length,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET MY REPORT BY ID

   Patient can access only their own report.
============================================================ */

export const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    /* ========================================================
       VALIDATE REPORT ID
    ======================================================== */

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID",
      });
    }

    const report = await Report.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    res.json({
      success: true,
      report,
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   DELETE MY REPORT

   Patient can delete only their own report.
============================================================ */

export const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    /* ========================================================
       VALIDATE REPORT ID
    ======================================================== */

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID",
      });
    }

    const report = await Report.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    /* ========================================================
       DELETE STORED FILE
    ======================================================== */

    if (report.storedFileName) {
      const filePath = `uploads/${report.storedFileName}`;

      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileErr) {
        console.error("Report file deletion failed:", fileErr.message);
      }
    }

    res.json({
      success: true,
      message: "Report deleted",
    });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   GET PATIENT REPORTS FOR DOCTOR

   Doctor can view reports of a patient only when:

   1. Logged-in user is a doctor
   2. Doctor profile exists
   3. Doctor has an appointment with that patient

   Endpoint:

   GET /api/reports/doctor/patients/:patientId

============================================================ */

export const getPatientReportsForDoctor = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    /* ========================================================
       ONLY DOCTORS
    ======================================================== */

    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can access patient medical reports",
      });
    }

    /* ========================================================
       VALIDATE PATIENT ID
    ======================================================== */

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        message: "Invalid patient ID",
      });
    }

    /* ========================================================
       FIND LOGGED-IN DOCTOR PROFILE
    ======================================================== */

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    /* ========================================================
       VERIFY DOCTOR ↔ PATIENT RELATION

       The doctor must have at least one appointment
       with this patient.
    ======================================================== */

    const appointment = await Appointment.findOne({
      doctor: doctor._id,
      patient: patientId,
    })
      .select("_id doctor patient status date slot")
      .sort({
        date: -1,
      });

    if (!appointment) {
      return res.status(403).json({
        message: "You are not authorized to view this patient's reports",
      });
    }

    /* ========================================================
       FETCH PATIENT REPORTS
    ======================================================== */

    const reports = await Report.find({
      user: patientId,
    }).sort({
      createdAt: -1,
    });

    /* ========================================================
       FORMAT RESPONSE
    ======================================================== */

    return res.json({
      success: true,
      patientId,
      reports,
      total: reports.length,
    });
  } catch (err) {
    console.error("GET PATIENT REPORTS FOR DOCTOR ERROR:", err);

    next(err);
  }
};
