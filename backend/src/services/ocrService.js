import fs from "fs";
import path from "path";
import Tesseract from "tesseract.js";
import pdfParse from "pdf-parse";

/**
 * Extract text from uploaded medical reports.
 *
 * PDF:
 * - Extracts embedded/selectable text.
 *
 * Images:
 * - Uses Tesseract OCR.
 */
export const extractTextFromFile = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();

  console.log("====================================");
  console.log("OCR: Processing file:", filePath);
  console.log("OCR: File type:", ext);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Uploaded file not found: ${filePath}`);
  }

  // ============================================
  // PDF
  // ============================================

  if (ext === ".pdf") {
    try {
      const buffer = fs.readFileSync(filePath);

      console.log("OCR: PDF size:", buffer.length, "bytes");

      const data = await pdfParse(buffer);

      const text = data.text?.trim() || "";

      console.log("OCR: Extracted PDF text length:", text.length);

      if (text.length > 20) {
        console.log("OCR: PDF text extraction successful");
        console.log("OCR: Preview:", text.substring(0, 300));
        return text;
      }

      console.warn("OCR: PDF has minimal/no selectable text (likely scanned). Falling back to direct multimodal analysis.");
      return "";
    } catch (err) {
      console.warn("OCR: pdf-parse failed:", err.message, ". Falling back to direct multimodal analysis.");
      return "";
    }
  }

  // ============================================
  // IMAGE OCR
  // ============================================

  if ([".jpg", ".jpeg", ".png"].includes(ext)) {
    try {
      console.log("OCR: Starting Tesseract OCR...");

      const { data } = await Tesseract.recognize(filePath, "eng", {
        logger: (info) => {
          if (info.status === "recognizing text") {
            console.log(
              `OCR progress: ${Math.round((info.progress || 0) * 100)}%`,
            );
          }
        },
      });

      const text = data.text?.trim() || "";

      console.log("OCR: Extracted image text length:", text.length);

      if (text.length > 20) {
        console.log("OCR: Image OCR successful");
        console.log("OCR: Preview:", text.substring(0, 300));
        return text;
      }

      console.warn("OCR: Image OCR returned minimal text. Falling back to direct multimodal analysis.");
      return text;
    } catch (err) {
      console.warn("OCR: Tesseract failed:", err.message, ". Falling back to direct multimodal analysis.");
      return "";
    }
  }

  throw new Error(`Unsupported file type for text extraction: ${ext}`);
};
