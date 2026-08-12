import fs from "fs";
import Report from "../models/Report.js";
import Notification from "../models/Notification.js";
import { extractTextFromFile } from "../services/ocrService.js";
import { analyzeReportText, analyzeReportFile } from "../services/aiService.js";

export const uploadReport = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const report = await Report.create({
      user: req.user._id,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,
      fileType: req.file.mimetype,
      status: "processing"
    });

    // Respond immediately with the processing record; analysis continues async.
    res.status(202).json({ report });

    try {
      const text = await extractTextFromFile(req.file.path);
      let analysis;

      if (text && text.trim().length > 20) {
        console.log("Report Analysis: Using extracted text analysis...");
        analysis = await analyzeReportText(text);
        report.extractedText = text;
      } else {
        console.log("Report Analysis: Text sparse or scanned document. Using Gemini direct multimodal file analysis...");
        analysis = await analyzeReportFile(req.file.path, req.file.mimetype);
        report.extractedText = text || "[Multimodal File Analysis]";
      }

      report.reportTitle = analysis.reportTitle || "Medical Test Report";
      report.patientName = analysis.patientName || undefined;
      report.reportDate = analysis.reportDate || undefined;
      report.aiSummary = analysis.summary;
      report.keyFindings = analysis.keyFindings || [];
      report.abnormalValues = analysis.abnormalValues || [];
      report.normalValues = analysis.normalValues || [];
      report.riskLevel = analysis.riskLevel || "healthy";
      report.riskConfidence = analysis.riskConfidence || 80;
      report.riskReasoning = analysis.riskReasoning;
      report.recommendedNextSteps = analysis.recommendedNextSteps;
      report.status = "completed";
      report.errorMessage = undefined;
      await report.save();

      await Notification.create({
        user: req.user._id,
        type: "report",
        title: "Report analysis complete",
        message: `Your report "${report.originalFileName}" has been analyzed.`,
        relatedId: report._id
      });
    } catch (analysisErr) {
      console.error("Report analysis failed:", analysisErr.message);
      report.status = "failed";
      report.errorMessage = analysisErr.message || "Failed to analyze report";
      report.aiSummary = `Report analysis failed: ${analysisErr.message}`;
      await report.save();
    }
  } catch (err) {
    next(err);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

export const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, user: req.user._id });
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json({ report });
  } catch (err) {
    next(err);
  }
};

export const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!report) return res.status(404).json({ message: "Report not found" });
    if (report.storedFileName) {
      const filePath = `uploads/${report.storedFileName}`;
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.json({ message: "Report deleted" });
  } catch (err) {
    next(err);
  }
};
