import React, { useEffect, useRef, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import RiskBadge from "../components/RiskBadge";
import type { Report } from "../types";

import {
  UploadCloud,
  FileText,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Activity,
  ShieldCheck,
  CalendarDays,
  User,
  ArrowRight,
  FileCheck2,
  Brain,
  RefreshCw,
  XCircle,
  TrendingUp,
  Stethoscope,
  Zap,
  Lock,
} from "lucide-react";

const Reports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<Report | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fileInput = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const { data } = await api.get("/reports");

      setReports(data.reports);

      if (selected?._id) {
        const updated = data.reports.find(
          (r: Report) => r._id === selected._id,
        );

        if (updated) {
          setSelected(updated);
        }
      }
    } catch (error) {
      console.error("Failed to load reports:", error);
    }
  };

  useEffect(() => {
    load();

    const interval = setInterval(load, 4000);

    return () => clearInterval(interval);
  }, [selected?._id]);

  const handleUpload = async (file: File) => {
    if (!file) return;

    setUploadError("");

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Please upload a PDF, JPG or PNG file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size must be less than 10MB.");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post("/reports", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await load();
    } catch (error: any) {
      console.error("Upload failed:", error);

      setUploadError(
        error.response?.data?.message ||
          "Report upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setDragActive(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      handleUpload(file);
    }
  };

  const completedReports = reports.filter(
    (r) => r.status === "completed",
  ).length;

  const processingReports = reports.filter(
    (r) => r.status === "processing",
  ).length;

  const failedReports = reports.filter((r) => r.status === "failed").length;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/60 dark:from-slate-950 dark:via-slate-950 dark:to-blue-950/20 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* =====================================================
              PREMIUM BLUE HEADER
          ===================================================== */}

          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 md:p-8 text-white shadow-2xl shadow-blue-500/20">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="absolute right-1/4 top-10 h-24 w-24 rounded-full border border-white/10" />

            <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                  <Sparkles size={14} />
                  AI Powered Medical Analysis
                </div>

                <div className="flex items-start gap-4">
                  <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md sm:flex">
                    <Brain size={34} />
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                      AI Medical Report Analyzer
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
                      Upload your medical report and let NexaCare AI transform
                      complex medical information into simple, understandable
                      health insights.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs backdrop-blur-md border border-white/10">
                    <Zap size={14} />
                    AI Analysis
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs backdrop-blur-md border border-white/10">
                    <ShieldCheck size={14} />
                    Secure
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs backdrop-blur-md border border-white/10">
                    <FileCheck2 size={14} />
                    Easy to Understand
                  </div>
                </div>
              </div>

              <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
                <ShieldCheck size={32} />

                <p className="mt-3 text-sm font-bold">Secure & Private</p>

                <p className="mt-1 max-w-[180px] text-xs leading-5 text-white/70">
                  Your health reports are handled securely by NexaCare AI.
                </p>
              </div>
            </div>
          </section>

          {/* =====================================================
              PREMIUM STAT CARDS
          ===================================================== */}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {/* Total */}

            <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/40">
                  <FileText size={19} />
                </div>

                <span className="text-[10px] font-bold tracking-wider text-blue-500">
                  TOTAL
                </span>
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                {reports.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">Medical reports</p>
            </div>

            {/* Completed */}

            <div className="group rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/30">
                  <CheckCircle2 size={19} />
                </div>

                <span className="text-[10px] font-bold tracking-wider text-emerald-500">
                  READY
                </span>
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                {completedReports}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Successfully analyzed
              </p>
            </div>

            {/* Processing */}

            <div className="group rounded-2xl border border-cyan-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-600 dark:bg-cyan-950/30">
                  <Loader2 size={19} />
                </div>

                <span className="text-[10px] font-bold tracking-wider text-cyan-500">
                  AI
                </span>
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                {processingReports}
              </p>

              <p className="mt-1 text-xs text-slate-500">Currently analyzing</p>
            </div>

            {/* Failed */}

            <div className="group rounded-2xl border border-red-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-red-50 p-2.5 text-red-600 dark:bg-red-950/30">
                  <XCircle size={19} />
                </div>

                <span className="text-[10px] font-bold tracking-wider text-red-500">
                  ATTENTION
                </span>
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                {failedReports}
              </p>

              <p className="mt-1 text-xs text-slate-500">Failed analyses</p>
            </div>
          </div>

          {/* =====================================================
              PREMIUM UPLOAD AREA
          ===================================================== */}

          <section
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`group relative cursor-pointer overflow-hidden rounded-[28px] border-2 border-dashed p-8 text-center transition-all md:p-12 ${
              dragActive
                ? "border-blue-500 bg-blue-50 shadow-xl shadow-blue-500/10 dark:bg-blue-950/30"
                : "border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-blue-950/20"
            }`}
          >
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];

                if (file) {
                  handleUpload(file);
                }

                e.target.value = "";
              }}
            />

            <div className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-500/10" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/20 transition group-hover:scale-105">
              {uploading ? (
                <Loader2 size={34} className="animate-spin" />
              ) : (
                <UploadCloud size={34} />
              )}
            </div>

            <h2 className="relative mt-6 text-xl font-bold text-slate-900 dark:text-white">
              {uploading
                ? "Uploading your report..."
                : "Upload your medical report"}
            </h2>

            <p className="relative mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
              {uploading
                ? "Please wait while NexaCare AI processes your file."
                : "Drag & drop your medical report here or click below to browse your device."}
            </p>

            <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/40">
                PDF
              </span>

              <span className="rounded-lg bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-600 dark:bg-cyan-950/30">
                JPG
              </span>

              <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/30">
                PNG
              </span>

              <span className="text-xs text-slate-400">Maximum 10MB</span>
            </div>

            {!uploading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInput.current?.click();
                }}
                className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-xl"
              >
                <UploadCloud size={17} />
                Choose Report
              </button>
            )}
          </section>

          {/* Upload Error */}

          {uploadError && (
            <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
              <AlertTriangle size={18} />
              {uploadError}
            </div>
          )}

          {/* =====================================================
              REPORTS + AI ANALYSIS
          ===================================================== */}

          <section className="grid gap-6 lg:grid-cols-5">
            {/* ===================================================
                REPORT LIST
            =================================================== */}

            <div className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Medical history
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Your Reports
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Select a report to view its AI analysis.
                  </p>
                </div>

                <button
                  onClick={load}
                  className="rounded-xl border border-blue-100 bg-white p-2.5 text-slate-500 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900"
                  title="Refresh reports"
                >
                  <RefreshCw size={17} />
                </button>
              </div>

              <div className="space-y-3">
                {reports.map((r) => {
                  const isSelected = selected?._id === r._id;

                  return (
                    <div
                      key={r._id}
                      onClick={() => setSelected(r)}
                      className={`group cursor-pointer rounded-2xl border p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                        isSelected
                          ? "border-blue-400 bg-blue-50/60 ring-4 ring-blue-50 dark:border-blue-500 dark:bg-blue-950/20 dark:ring-blue-950/30"
                          : "border-slate-200 bg-white hover:border-blue-200 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`rounded-xl p-2.5 ${
                            isSelected
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                              : "bg-blue-50 text-blue-600 dark:bg-blue-950/40"
                          }`}
                        >
                          <FileText size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-800 dark:text-white">
                                {r.originalFileName}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                                <FileCheck2 size={11} />
                                Medical Report
                              </p>
                            </div>

                            {r.status === "completed" && (
                              <RiskBadge level={r.riskLevel} />
                            )}

                            {r.status === "processing" && (
                              <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-600 dark:bg-blue-950/40">
                                <Loader2 size={11} className="animate-spin" />
                                Analyzing
                              </span>
                            )}

                            {r.status === "failed" && (
                              <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-600 dark:bg-red-950/40">
                                <XCircle size={11} />
                                Failed
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[11px] text-slate-400">
                              Click to view analysis
                            </span>

                            <ArrowRight
                              size={14}
                              className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {reports.length === 0 && (
                  <div className="rounded-3xl border border-dashed border-blue-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-400 dark:bg-blue-950/40">
                      <FileText size={25} />
                    </div>

                    <h3 className="mt-4 font-bold text-slate-800 dark:text-white">
                      No reports yet
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Upload your first medical report above to get an
                      AI-powered health explanation.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ===================================================
                AI ANALYSIS PANEL
            =================================================== */}

            <div className="lg:col-span-3">
              <div className="sticky top-6 overflow-hidden rounded-[28px] border border-blue-100 bg-white shadow-xl shadow-blue-500/5 dark:border-slate-800 dark:bg-slate-900">
                {selected ? (
                  <>
                    {/* Analysis Header */}

                    <div className="border-b border-blue-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 p-6 dark:border-slate-800 dark:from-blue-950/30 dark:via-slate-900 dark:to-cyan-950/20">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 gap-3">
                          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 p-3 text-white shadow-lg shadow-blue-500/20">
                            <Brain size={22} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                              AI Health Analysis
                            </p>

                            <h2 className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-white">
                              {selected.reportTitle ||
                                selected.originalFileName}
                            </h2>

                            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                              {selected.patientName && (
                                <span className="flex items-center gap-1">
                                  <User size={12} />
                                  {selected.patientName}
                                </span>
                              )}

                              {selected.reportDate && (
                                <span className="flex items-center gap-1">
                                  <CalendarDays size={12} />
                                  {selected.reportDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {selected.status === "completed" && (
                            <RiskBadge level={selected.riskLevel} />
                          )}

                          {selected.status === "processing" && (
                            <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/40">
                              <Loader2 size={13} className="animate-spin" />
                              Processing
                            </div>
                          )}

                          {selected.status === "failed" && (
                            <div className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                              <XCircle size={13} />
                              Failed
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Analysis Content */}

                    <div className="max-h-[720px] space-y-6 overflow-y-auto p-6">
                      {/* Failed */}

                      {selected.status === "failed" ? (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/40 dark:bg-red-950/20">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-red-100 p-2.5 text-red-600">
                              <AlertTriangle size={19} />
                            </div>

                            <div>
                              <h3 className="font-bold text-red-800 dark:text-red-300">
                                Analysis Could Not Be Completed
                              </h3>

                              <p className="mt-1 text-xs text-red-600">
                                Please try uploading the report again.
                              </p>
                            </div>
                          </div>

                          <p className="mt-4 text-sm leading-6 text-red-700 dark:text-red-300">
                            {selected.errorMessage ||
                              selected.aiSummary ||
                              "An error occurred while analyzing this report."}
                          </p>
                        </div>
                      ) : (
                        <>
                          {/* Processing */}

                          {selected.status === "processing" && (
                            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900/40 dark:bg-blue-950/20">
                              <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-900/40">
                                  <Loader2 size={19} className="animate-spin" />
                                </div>

                                <div>
                                  <h3 className="font-bold text-blue-800 dark:text-blue-300">
                                    AI is analyzing your report
                                  </h3>

                                  <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                                    Extracting medical information and
                                    generating health insights...
                                  </p>
                                </div>
                              </div>

                              <div className="mt-5 h-2 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-900/40">
                                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-blue-600 to-cyan-500" />
                              </div>
                            </div>
                          )}

                          {/* Executive Summary */}

                          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50/50 p-5 dark:border-blue-900/30 dark:from-blue-950/30 dark:to-cyan-950/20">
                            <div className="flex items-center gap-3">
                              <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm dark:bg-slate-800">
                                <Sparkles size={18} />
                              </div>

                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                                  AI Executive Summary
                                </p>

                                <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                                  What your report means
                                </h3>
                              </div>
                            </div>

                            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                              {selected.aiSummary ||
                                (selected.status === "processing"
                                  ? "Analyzing report contents, please wait..."
                                  : "No AI summary available.")}
                            </p>
                          </div>

                          {/* Key Findings */}

                          {selected.keyFindings &&
                            selected.keyFindings.length > 0 && (
                              <div>
                                <div className="mb-3 flex items-center gap-2">
                                  <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                                    <TrendingUp size={15} />
                                  </div>

                                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Key Findings
                                  </h3>
                                </div>

                                <div className="space-y-2">
                                  {selected.keyFindings.map((finding, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 dark:border-emerald-900/30 dark:bg-emerald-950/10"
                                    >
                                      <CheckCircle2
                                        size={16}
                                        className="mt-0.5 shrink-0 text-emerald-500"
                                      />

                                      <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                                        {finding}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Abnormal Values */}

                          {selected.abnormalValues &&
                            selected.abnormalValues.length > 0 && (
                              <div>
                                <div className="mb-3 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
                                      <AlertTriangle size={15} />
                                    </div>

                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                      Attention Needed
                                    </h3>
                                  </div>

                                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                                    {selected.abnormalValues.length} values
                                  </span>
                                </div>

                                <div className="space-y-3">
                                  {selected.abnormalValues.map((v, i) => (
                                    <div
                                      key={i}
                                      className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/40 dark:bg-amber-950/10"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-bold text-slate-800 dark:text-white">
                                          {v.parameter}
                                        </span>

                                        <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-amber-700 shadow-sm dark:bg-slate-800">
                                          {v.value}
                                        </span>
                                      </div>

                                      <p className="mt-2 text-[11px] text-slate-400">
                                        Normal range: {v.normalRange}
                                      </p>

                                      {v.explanation && (
                                        <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
                                          {v.explanation}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Normal Values */}

                          {selected.normalValues &&
                            selected.normalValues.length > 0 && (
                              <div>
                                <div className="mb-3 flex items-center gap-2">
                                  <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                                    <CheckCircle2 size={15} />
                                  </div>

                                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Healthy Parameters
                                  </h3>

                                  <span className="text-[10px] text-slate-400">
                                    ({selected.normalValues.length})
                                  </span>
                                </div>

                                <div className="grid gap-2 sm:grid-cols-2">
                                  {selected.normalValues.map((nv, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 dark:border-emerald-900/30 dark:bg-emerald-950/10"
                                    >
                                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        {nv.parameter}
                                      </span>

                                      <span className="text-xs font-bold text-emerald-600">
                                        {nv.value}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Clinical Evaluation */}

                          {selected.riskReasoning && (
                            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 dark:border-blue-900/30 dark:bg-blue-950/20">
                              <div className="flex items-center gap-2">
                                <Activity size={17} className="text-blue-600" />

                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                  Clinical Evaluation
                                </h3>
                              </div>

                              <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-300">
                                {selected.riskReasoning}
                              </p>
                            </div>
                          )}

                          {/* Recommended Next Steps */}

                          {selected.recommendedNextSteps && (
                            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 dark:border-blue-900/30 dark:bg-blue-950/20">
                              <div className="flex items-center gap-2">
                                <Stethoscope
                                  size={17}
                                  className="text-blue-600"
                                />

                                <h3 className="text-sm font-bold text-blue-800 dark:text-blue-300">
                                  Recommended Next Steps
                                </h3>
                              </div>

                              <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-300">
                                {selected.recommendedNextSteps}
                              </p>
                            </div>
                          )}

                          {/* Doctor CTA */}

                          {selected.status === "completed" && (
                            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 p-5 text-white shadow-lg shadow-blue-500/10 sm:flex-row sm:items-center">
                              <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-white/15 p-2.5">
                                  <Stethoscope size={20} />
                                </div>

                                <div>
                                  <p className="text-sm font-bold">
                                    Need professional guidance?
                                  </p>

                                  <p className="mt-1 text-xs text-white/70">
                                    Connect with a verified doctor.
                                  </p>
                                </div>
                              </div>

                              <a
                                href="/doctors"
                                className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50"
                              >
                                Find Doctor
                                <ArrowRight size={14} />
                              </a>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  /* =================================================
                     EMPTY ANALYSIS STATE
                  ================================================= */

                  <div className="flex min-h-[560px] flex-col items-center justify-center p-8 text-center">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-full bg-blue-200/60 blur-3xl" />

                      <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/20">
                        <Brain size={34} />
                      </div>
                    </div>

                    <h2 className="mt-7 text-xl font-bold text-slate-900 dark:text-white">
                      Your AI Health Analysis
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Select a report from the left to view its complete
                      AI-powered health breakdown, key findings and recommended
                      next steps.
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-600 dark:bg-emerald-950/30">
                        <CheckCircle2 size={13} />
                        Key Findings
                      </span>

                      <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-600 dark:bg-amber-950/30">
                        <AlertTriangle size={13} />
                        Abnormal Values
                      </span>

                      <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-600 dark:bg-blue-950/30">
                        <Sparkles size={13} />
                        AI Summary
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* =====================================================
              SECURITY FOOTER
          ===================================================== */}

          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/40">
                <Lock size={18} />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-white">
                  Your health information matters
                </p>

                <p className="text-[11px] text-slate-400">
                  NexaCare AI is designed with privacy and security in mind.
                </p>
              </div>
            </div>

            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              AI-assisted • Not a medical diagnosis
            </span>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Reports;
