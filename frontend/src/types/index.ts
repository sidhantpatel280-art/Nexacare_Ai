export interface User {
  id: string;
  name: string;
  email: string;
  role: "patient" | "doctor" | "admin";
}

export interface Doctor {
  _id: string;
  user: { name: string; email: string };
  specialty: string;
  hospital?: string;
  city?: string;
  languages?: string[];
  experienceYears: number;
  feeINR: number;
  rating: number;
  ratingCount: number;
  isVerified: boolean;
}

export interface Report {
  _id: string;
  originalFileName: string;
  reportTitle?: string;
  patientName?: string;
  reportDate?: string;
  aiSummary?: string;
  keyFindings?: string[];
  errorMessage?: string;
  riskLevel?: "healthy" | "low" | "medium" | "high";
  riskConfidence?: number;
  riskReasoning?: string;
  recommendedNextSteps?: string;
  status: "processing" | "completed" | "failed";
  createdAt: string;
  abnormalValues?: {
    parameter: string;
    value: string;
    normalRange: string;
    severity: string;
    explanation?: string;
  }[];
  normalValues?: {
    parameter: string;
    value: string;
    normalRange: string;
  }[];
}

export interface DashboardData {
  healthScore: number;
  riskLevel: string;
  reasons: string[];
  bmi: number | null;
  latestReport: {
    id: string;
    summary?: string;
    riskLevel?: string;
    createdAt: string;
  } | null;
}
