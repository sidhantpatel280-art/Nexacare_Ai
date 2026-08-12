import React, { useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  Stethoscope,
  AlertTriangle,
  Sparkles,
  Plus,
  X,
  Clock3,
  Activity,
  ShieldCheck,
  ArrowRight,
  Brain,
  Search,
  CheckCircle2,
  HeartPulse,
} from "lucide-react";
import { Link } from "react-router-dom";

interface SymptomResult {
  urgentCareAdvised?: boolean;
  possibleConditions?: string[];
  recommendedSpecialist?: string;
  nextSteps?: string;
  disclaimer?: string;
}

const SymptomChecker: React.FC = () => {
  const [symptomInput, setSymptomInput] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [durationDays, setDurationDays] = useState(1);
  const [severity, setSeverity] = useState("mild");
  const [result, setResult] = useState<SymptomResult | null>(null);
  const [loading, setLoading] = useState(false);

  const addSymptom = () => {
    const value = symptomInput.trim();

    if (!value) return;

    if (
      symptoms.some((symptom) => symptom.toLowerCase() === value.toLowerCase())
    ) {
      setSymptomInput("");
      return;
    }

    setSymptoms((current) => [...current, value]);
    setSymptomInput("");
  };

  const removeSymptom = (index: number) => {
    setSymptoms((current) => current.filter((_, i) => i !== index));
  };

  const submit = async () => {
    if (!symptoms.length) return;

    setLoading(true);
    setResult(null);

    try {
      const { data } = await api.post("/symptom-checker", {
        symptoms,
        durationDays,
        severity,
      });

      setResult(data.result.aiAssessment);
    } catch (error) {
      console.error("Symptom analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityStyle = (value: string) => {
    if (value === "mild") {
      return {
        active: "border-blue-400 bg-blue-50 text-blue-700",
        icon: "bg-blue-100 text-blue-600",
      };
    }

    if (value === "moderate") {
      return {
        active: "border-cyan-400 bg-cyan-50 text-cyan-700",
        icon: "bg-cyan-100 text-cyan-600",
      };
    }

    return {
      active: "border-red-400 bg-red-50 text-red-700",
      icon: "bg-red-100 text-red-600",
    };
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* =====================================================
              PREMIUM BLUE HEADER
          ===================================================== */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white shadow-xl shadow-blue-500/20 md:p-8">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur">
                  <Sparkles size={15} />
                  AI Powered Health Assessment
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden rounded-2xl border border-white/20 bg-white/15 p-3 backdrop-blur sm:flex">
                    <Stethoscope size={30} />
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                      Symptom Checker
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
                      Describe what you're feeling and get AI-guided next steps
                      based on the symptoms you provide.
                    </p>
                  </div>
                </div>
              </div>

              <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
                <Brain size={34} className="text-white" />

                <p className="mt-3 text-sm font-semibold">Smart Analysis</p>

                <p className="mt-1 max-w-[170px] text-xs leading-5 text-white/70">
                  Understand possible concerns and recommended next steps.
                </p>
              </div>
            </div>
          </section>

          {/* =====================================================
              MAIN CHECKER
          ===================================================== */}

          <section className="grid gap-6 lg:grid-cols-3">
            {/* LEFT / MAIN FORM */}

            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm lg:col-span-2 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Activity size={20} />
                    </div>

                    <h2 className="text-xl font-bold text-slate-900">
                      Tell us how you're feeling
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    Add all symptoms that you're currently experiencing.
                  </p>
                </div>

                <div className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 sm:flex sm:items-center sm:gap-1.5">
                  <ShieldCheck size={14} />
                  Private
                </div>
              </div>

              {/* Symptoms Input */}

              <div className="mt-7">
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Symptoms
                </label>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value={symptomInput}
                      onChange={(e) => setSymptomInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSymptom();
                        }
                      }}
                      placeholder="e.g. headache, fever, fatigue"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={addSymptom}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700"
                  >
                    <Plus size={17} />
                    Add Symptom
                  </button>
                </div>

                {/* Symptom Chips */}

                {symptoms.length > 0 ? (
                  <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        Selected Symptoms
                      </span>

                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-500 shadow-sm">
                        {symptoms.length} added
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {symptoms.map((symptom, index) => (
                        <span
                          key={`${symptom}-${index}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-blue-700 shadow-sm"
                        >
                          <Activity size={13} />

                          {symptom}

                          <button
                            type="button"
                            onClick={() => removeSymptom(index)}
                            className="rounded-full p-0.5 text-blue-400 transition hover:bg-red-50 hover:text-red-500"
                            aria-label={`Remove ${symptom}`}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 p-5 text-center">
                    <Search size={22} className="mx-auto text-blue-200" />

                    <p className="mt-2 text-xs text-slate-400">
                      No symptoms added yet. Start by entering a symptom above.
                    </p>
                  </div>
                )}
              </div>

              {/* Duration + Severity */}

              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {/* Duration */}

                <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                      <Clock3 size={18} />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-800">
                        Duration
                      </label>

                      <p className="text-xs text-slate-400">
                        How long have you had these symptoms?
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm font-semibold outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />

                    <span className="whitespace-nowrap text-sm font-medium text-slate-500">
                      day{durationDays !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Severity */}

                <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                      <AlertTriangle size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Severity
                      </p>

                      <p className="text-xs text-slate-400">
                        How severe does it feel?
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[
                      {
                        value: "mild",
                        label: "Mild",
                      },
                      {
                        value: "moderate",
                        label: "Moderate",
                      },
                      {
                        value: "severe",
                        label: "Severe",
                      },
                    ].map((option) => {
                      const selected = severity === option.value;
                      const styles = getSeverityStyle(option.value);

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setSeverity(option.value)}
                          className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                            selected
                              ? styles.active
                              : "border-blue-100 bg-white text-slate-500 hover:border-blue-300"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Analyze Button */}

              <button
                type="button"
                onClick={submit}
                disabled={loading || !symptoms.length}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    AI is analyzing your symptoms...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Analyze Symptoms with AI
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

              {!symptoms.length && (
                <p className="mt-3 text-center text-xs text-slate-400">
                  Add at least one symptom to start the analysis.
                </p>
              )}
            </div>

            {/* ===================================================
                RIGHT INFO PANEL
            =================================================== */}

            <div className="space-y-5">
              {/* How it works */}

              <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Brain size={23} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  How it works
                </h3>

                <div className="mt-5 space-y-4">
                  {[
                    {
                      number: "01",
                      title: "Add symptoms",
                      text: "Tell us what you're experiencing.",
                    },
                    {
                      number: "02",
                      title: "Set details",
                      text: "Add duration and severity.",
                    },
                    {
                      number: "03",
                      title: "Get AI insights",
                      text: "Receive possible concerns and next steps.",
                    },
                  ].map((item) => (
                    <div key={item.number} className="flex gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-600">
                        {item.number}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {item.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy */}

              <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Your information
                    </h3>

                    <p className="text-xs text-blue-600">
                      Protected in NexaCare AI
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-5 text-slate-500">
                  Use the symptom checker as a guidance tool. It does not
                  replace professional medical diagnosis or emergency care.
                </p>
              </div>

              {/* Doctor CTA */}

              <Link
                to="/doctors"
                className="group flex items-center justify-between rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-3 text-blue-600 shadow-sm">
                    <Stethoscope size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Need a doctor?
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Find a verified specialist
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={18}
                  className="text-blue-500 transition group-hover:translate-x-1"
                />
              </Link>
            </div>
          </section>

          {/* =====================================================
              RESULT
          ===================================================== */}

          {result && (
            <section className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
              {/* Result Header */}

              <div className="border-b border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50/50 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-blue-600 p-3 text-white shadow-lg shadow-blue-500/20">
                      <Sparkles size={24} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                        AI Analysis Complete
                      </p>

                      <h2 className="mt-1 text-2xl font-bold text-slate-900">
                        Your Symptom Assessment
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Review the AI-generated guidance below.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600">
                    <CheckCircle2 size={15} />
                    Analysis Complete
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8">
                {/* Urgent Warning */}

                {result.urgentCareAdvised && (
                  <div className="mb-6 flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-5">
                    <div className="rounded-xl bg-red-100 p-2.5 text-red-600">
                      <AlertTriangle size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-red-800">
                        Urgent Medical Attention Recommended
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-red-700">
                        Your reported symptoms may require prompt in-person
                        medical attention. Please contact a qualified healthcare
                        professional or local emergency service if symptoms are
                        severe or worsening.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                  {/* Possible Conditions */}

                  <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5 lg:col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                        <HeartPulse size={18} />
                      </div>

                      <h3 className="font-bold text-slate-900">
                        Possible Conditions
                      </h3>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      These are possibilities based on the information provided,
                      not a confirmed diagnosis.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {result.possibleConditions?.length ? (
                        result.possibleConditions.map((condition, index) => (
                          <span
                            key={`${condition}-${index}`}
                            className="rounded-xl border border-blue-100 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-sm"
                          >
                            {condition}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-slate-500">
                          No possible conditions were provided.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Specialist */}

                  <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                      <Stethoscope size={19} />
                    </div>

                    <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-blue-500">
                      Recommended Specialist
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {result.recommendedSpecialist || "General Physician"}
                    </h3>

                    <Link
                      to="/doctors"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Find a specialist
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>

                {/* Next Steps */}

                <div className="mt-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <CheckCircle2 size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Recommended Next Steps
                      </h3>

                      <p className="text-xs text-slate-400">
                        Guidance generated from your submitted symptoms.
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {result.nextSteps ||
                      "Please consult a healthcare professional for personalized advice."}
                  </p>
                </div>

                {/* Disclaimer */}

                {result.disclaimer && (
                  <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs italic leading-5 text-slate-400">
                      {result.disclaimer}
                    </p>
                  </div>
                )}

                {/* Doctor CTA */}

                <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 p-5 text-white sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white/15 p-2.5">
                      <Stethoscope size={21} />
                    </div>

                    <div>
                      <p className="font-bold">Want professional guidance?</p>

                      <p className="mt-1 text-xs text-white/70">
                        Connect with a verified doctor through NexaCare AI.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/doctors"
                    className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-blue-600 transition hover:bg-white/90"
                  >
                    Find a Doctor
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* =====================================================
              DISCLAIMER
          ===================================================== */}

          <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
            <AlertTriangle
              size={17}
              className="mt-0.5 shrink-0 text-amber-500"
            />

            <p className="text-xs leading-5 text-amber-700">
              NexaCare AI's symptom checker is intended for informational and
              educational guidance only. It does not provide a medical diagnosis
              and should not replace advice from a qualified healthcare
              professional.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SymptomChecker;
