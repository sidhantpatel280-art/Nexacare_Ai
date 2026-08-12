import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.5-flash";

const REPORT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reportTitle: { type: Type.STRING },
    patientName: { type: Type.STRING },
    reportDate: { type: Type.STRING },
    summary: { type: Type.STRING },
    keyFindings: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    abnormalValues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          parameter: { type: Type.STRING },
          value: { type: Type.STRING },
          normalRange: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["low", "moderate", "high"] },
          explanation: { type: Type.STRING },
        },
        required: ["parameter", "value", "normalRange", "severity", "explanation"],
      },
    },
    normalValues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          parameter: { type: Type.STRING },
          value: { type: Type.STRING },
          normalRange: { type: Type.STRING },
        },
        required: ["parameter", "value", "normalRange"],
      },
    },
    riskLevel: { type: Type.STRING, enum: ["healthy", "low", "medium", "high"] },
    riskConfidence: { type: Type.NUMBER },
    riskReasoning: { type: Type.STRING },
    recommendedNextSteps: { type: Type.STRING },
  },
  required: ["reportTitle", "summary", "keyFindings", "abnormalValues", "normalValues", "riskLevel", "riskConfidence", "riskReasoning", "recommendedNextSteps"],
};

/**
 * Extract text from Gemini response safely.
 */
const getResponseText = (response) => {
  return response.text?.trim() || "";
};

/**
 * Remove markdown code fences and isolate JSON content before parsing.
 */
const cleanJSON = (text) => {
  let cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
};

/**
 * Generic helper for JSON responses.
 */
async function askForJSON({ system, prompt, responseSchema, maxOutputTokens = 16384 }) {
  const config = {
    systemInstruction: system,
    maxOutputTokens,
    responseMimeType: "application/json",
  };

  if (responseSchema) {
    config.responseSchema = responseSchema;
  }

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config,
  });

  const text = getResponseText(response);

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  const cleaned = cleanJSON(text);

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Gemini JSON parsing failed (truncated/invalid):", cleaned.slice(0, 500));
    throw new Error("Gemini returned invalid JSON");
  }
}

/**
 * Generic helper for normal text responses.
 */
async function askForText({ system, prompt, maxOutputTokens = 4096 }) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      systemInstruction: system,
      maxOutputTokens,
    },
  });

  const text = getResponseText(response);

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

// ============================================================
// MEDICAL REPORT ANALYSIS
// ============================================================

const REPORT_SYSTEM_INSTRUCTION = `
You are NexaCare AI, a medical report explanation assistant.

You are NOT a doctor and must NEVER diagnose a disease.

Your job is to:
1. Explain medical/lab report values in simple beginner-friendly language.
2. Identify values that appear outside the provided reference range.
3. Explain why those values may need attention.
4. Give a general risk level.
5. Suggest reasonable next steps.
6. Always remind the user to consult a qualified healthcare professional.

Return ONLY valid JSON.

Important:
- riskConfidence must be a number from 0 to 100.
- Do not invent reference ranges when none are provided.
- Do not make a medical diagnosis.
- If the report appears normal, use riskLevel "healthy".
- Keep explanations clear and concise.
`;

export const analyzeReportText = async (extractedText) => {
  const prompt = `
Analyze the following medical report text.

Return only the JSON object requested above.

MEDICAL REPORT:
${String(extractedText || "").slice(0, 15000)}
`;

  return askForJSON({
    system: REPORT_SYSTEM_INSTRUCTION,
    prompt,
    responseSchema: REPORT_RESPONSE_SCHEMA,
    maxOutputTokens: 16384,
  });
};

/**
 * Analyze a medical report directly using Gemini multimodal vision (supports JPEG, PNG, PDF).
 */
export const analyzeReportFile = async (filePath, mimeType) => {
  const fileBuffer = fs.readFileSync(filePath);
  const base64Data = fileBuffer.toString("base64");

  const effectiveMimeType = mimeType === "application/pdf" ? "application/pdf" : mimeType || "image/jpeg";

  const contents = [
    {
      inlineData: {
        mimeType: effectiveMimeType,
        data: base64Data,
      },
    },
    "Analyze this medical report file and extract all information into the requested JSON schema.",
  ];

  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: REPORT_SYSTEM_INSTRUCTION,
      maxOutputTokens: 16384,
      responseMimeType: "application/json",
      responseSchema: REPORT_RESPONSE_SCHEMA,
    },
  });

  const text = getResponseText(response);

  if (!text) {
    throw new Error("Gemini returned an empty response for report file analysis");
  }

  const cleaned = cleanJSON(text);

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Gemini JSON parsing failed for multimodal file analysis:", cleaned.slice(0, 500));
    throw new Error("Gemini returned invalid JSON during file analysis");
  }
};

// ============================================================
// AI CHAT ASSISTANT
// ============================================================

export const chatWithAssistant = async (history, userMessage) => {
  const system = `
You are NexaCare AI's health assistant.

You explain:
- General health topics
- Medicines
- Diet
- Exercise
- Medical terminology
- Common healthcare questions

You are NOT a substitute for a doctor.

Rules:
- Do not diagnose.
- Do not claim certainty about a medical condition.
- For serious or emergency symptoms, advise the user to seek urgent professional medical care.
- Keep responses concise, friendly, and easy to understand.
`;

  const historyText = (history || [])
    .map((message) => {
      const role = message.role === "assistant" ? "Assistant" : "User";
      return `${role}: ${message.content}`;
    })
    .join("\n");

  const prompt = `
Previous conversation:

${historyText}

User's latest message:

${userMessage}

Answer the user's latest message clearly and safely.
`;

  return askForText({
    system,
    prompt,
    maxOutputTokens: 1200,
  });
};

// ============================================================
// SYMPTOM CHECKER
// ============================================================

export const assessSymptoms = async ({ symptoms, durationDays, severity }) => {
  const system = `
You are NexaCare AI's symptom-triage assistant.

You NEVER diagnose.

You may suggest POSSIBLE conditions as possibilities only.
You should suggest an appropriate specialist type and whether urgent
medical evaluation may be appropriate.

Return ONLY valid JSON using this exact schema:

{
  "possibleConditions": ["possible condition 1", "possible condition 2"],
  "recommendedSpecialist": "specialist type",
  "urgentCareAdvised": false,
  "nextSteps": "short practical guidance",
  "disclaimer": "This is not a medical diagnosis. Please consult a licensed physician."
}

Rules:
- possibleConditions are possibilities, NOT diagnoses.
- urgentCareAdvised must be true or false.
- Do not provide dangerous or overly specific treatment instructions.
`;

  const prompt = `
Symptoms:
 ${(symptoms || []).join(", ")}

Duration:
${durationDays} day(s)

Severity:
${severity}

Return only the JSON object.
`;

  return askForJSON({
    system,
    prompt,
    maxOutputTokens: 1200,
  });
};

// ============================================================
// PERSONALIZED DIET SUGGESTIONS
// ============================================================

export const suggestDietNotes = async (profile) => {
  const system = `
You are NexaCare AI's nutrition assistant.

Give 3-4 short and practical general diet suggestions.

Do not diagnose medical conditions.
Do not prescribe a medical diet.
Keep suggestions simple and safe.

Return plain text.
`;

  const prompt = `
Create personalized general diet guidance for this user profile:

${JSON.stringify(profile)}
`;

  return askForText({
    system,
    prompt,
    maxOutputTokens: 600,
  });
};

