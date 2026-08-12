import React, { useEffect, useState } from "react";
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  FileText,
  HeartPulse,
  MessageCircle,
  Pill,
  Ruler,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../api/client";
import Layout from "../components/Layout";
import RiskBadge from "../components/RiskBadge";
import { useAuth } from "../context/AuthContext";
import type { DashboardData } from "../types";

const scoreColor = (score: number) => {
  if (score >= 85) return "#2563eb";
  if (score >= 65) return "#06b6d4";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
};

const getScoreLabel = (score: number) => {
  if (score >= 85) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 40) return "Needs Attention";
  return "Critical";
};

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [diet, setDiet] = useState("");
  const [loading, setLoading] = useState(true);
  const [dietLoading, setDietLoading] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/health/dashboard");
        setData(response.data);
      } catch (error) {
        console.error("Dashboard loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const loadDiet = async () => {
    try {
      setDietLoading(true);

      const { data: responseData } = await api.get("/health/diet-suggestions");

      setDiet(responseData.notes);
    } catch (error) {
      console.error("Diet suggestion failed:", error);

      setDiet("Unable to generate suggestions right now. Please try again.");
    } finally {
      setDietLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin mx-auto" />

            <p className="mt-4 text-sm text-slate-500">
              Preparing your health dashboard...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!data) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-red-100 dark:border-red-900/40 p-8 text-center max-w-md shadow-sm">
            <HeartPulse className="mx-auto text-red-500" size={40} />

            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              Dashboard unavailable
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              We couldn't load your health information. Please refresh and try
              again.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  const score = data.healthScore;
  const color = scoreColor(score);
  const scoreLabel = getScoreLabel(score);

  const chartData = [
    {
      name: "Health Score",
      value: score,
      fill: color,
    },
  ];

  return (
    <Layout>
      {/* =====================================================
          PREMIUM BLUE HERO
      ====================================================== */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 md:p-8 mb-6 text-white shadow-xl shadow-blue-500/20">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute right-24 bottom-[-120px] w-80 h-80 rounded-full bg-cyan-300/20 blur-3xl" />

        <div className="absolute left-1/2 top-[-100px] w-56 h-56 rounded-full bg-blue-300/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
              <Sparkles size={14} />
              AI-powered health overview
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] || "there"} 👋
            </h1>

            <p className="mt-2 text-white/80 max-w-xl leading-6">
              Here's your personalized health overview. Understand your reports,
              monitor your wellness, and make informed health decisions.
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                to="/reports"
                className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 px-4 py-2.5 rounded-xl text-sm font-bold transition"
              >
                <UploadCloud size={17} />
                Analyze Report
              </Link>

              <Link
                to="/chat"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl text-sm font-semibold transition"
              >
                <MessageCircle size={17} />
                Ask AI
              </Link>
            </div>
          </div>

          <div className="hidden md:flex w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 items-center justify-center shadow-lg">
            <HeartPulse size={46} />
          </div>
        </div>
      </section>

      {/* =====================================================
          BLUE PREMIUM STATS
      ====================================================== */}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {/* Health Score */}
        <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Health Score
              </p>

              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {score}
                <span className="text-base text-slate-400">/100</span>
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
              <HeartPulse size={22} />
            </div>
          </div>

          <div className="mt-4 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${score}%`,
                background: "linear-gradient(90deg, #2563eb, #06b6d4)",
              }}
            />
          </div>

          <p className="text-xs mt-2 font-semibold text-blue-600">
            {scoreLabel}
          </p>
        </div>

        {/* Reports */}
        <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Medical Reports
              </p>

              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {data.latestReport ? "1+" : "0"}
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 text-cyan-600 flex items-center justify-center">
              <FileText size={22} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4">
            AI-powered report analysis
          </p>
        </div>

        {/* BMI */}
        <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                BMI
              </p>

              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {data.bmi || "—"}
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 flex items-center justify-center">
              <Ruler size={22} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4">
            Based on your health profile
          </p>
        </div>

        {/* Security */}
        <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Health Status
              </p>

              <p className="text-xl font-bold text-slate-900 dark:text-white mt-3">
                Protected
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4">
            Your health data is secured
          </p>
        </div>
      </section>

      {/* =====================================================
          HEALTH SCORE + AI INSIGHTS
      ====================================================== */}

      <section className="grid xl:grid-cols-5 gap-5 mb-6">
        {/* Health Score */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-blue-100 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-blue-600">
                Your health score
              </p>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Overall wellness
              </h2>
            </div>

            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
              <Activity size={20} />
            </div>
          </div>

          <div className="relative h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="70%"
                outerRadius="92%"
                barSize={18}
                data={chartData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />

                <RadialBar background dataKey="value" cornerRadius={12} />
              </RadialBarChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-5xl font-bold text-slate-900 dark:text-white">
                {score}
              </span>

              <span className="text-sm text-slate-400 mt-1">out of 100</span>
            </div>
          </div>

          <div className="text-center -mt-3">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-blue-50 text-blue-700">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              {scoreLabel}
            </span>
          </div>
        </div>

        {/* AI Insights */}
        <div className="xl:col-span-3 bg-white dark:bg-slate-900 rounded-3xl border border-blue-100 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-blue-600">
                AI health insights
              </p>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Why this score?
              </h2>
            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
              <Sparkles size={21} />
            </div>
          </div>

          <div className="space-y-3">
            {data.reasons?.length > 0 ? (
              data.reasons.map((reason, index) => (
                <div
                  key={index}
                  className="flex gap-3 p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100/70 dark:border-blue-900/30"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold">{index + 1}</span>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-6">
                    {reason}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm text-slate-500">
                No health score insights available yet.
              </div>
            )}
          </div>

          {data.bmi && (
            <div className="mt-5 flex items-center justify-between p-4 rounded-2xl border border-blue-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Ruler size={18} />
                </div>

                <div>
                  <p className="text-xs text-slate-400">Body Mass Index</p>

                  <p className="font-semibold text-slate-800 dark:text-white">
                    BMI
                  </p>
                </div>
              </div>

              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {data.bmi}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          QUICK ACTIONS
      ====================================================== */}

      <section className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-blue-600">
              Quick access
            </p>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              What would you like to do?
            </h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Report */}
          <Link
            to="/reports"
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center mb-4">
              <UploadCloud size={22} />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Analyze Report
              </h3>

              <ArrowRight
                size={18}
                className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition"
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Upload and understand your medical report.
            </p>
          </Link>

          {/* Symptoms */}
          <Link
            to="/symptom-checker"
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 text-cyan-600 flex items-center justify-center mb-4">
              <Stethoscope size={22} />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Check Symptoms
              </h3>

              <ArrowRight
                size={18}
                className="text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-1 transition"
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Get AI-guided next steps for your symptoms.
            </p>
          </Link>

          {/* Doctors */}
          <Link
            to="/doctors"
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 flex items-center justify-center mb-4">
              <CalendarCheck2 size={22} />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Find a Doctor
              </h3>

              <ArrowRight
                size={18}
                className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition"
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Find verified doctors and book consultations.
            </p>
          </Link>

          {/* AI */}
          <Link
            to="/chat"
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-950/30 text-violet-600 flex items-center justify-center mb-4">
              <MessageCircle size={22} />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Ask NexaCare AI
              </h3>

              <ArrowRight
                size={18}
                className="text-slate-300 group-hover:text-violet-600 group-hover:translate-x-1 transition"
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Ask questions about symptoms, medicines and reports.
            </p>
          </Link>
        </div>
      </section>

      {/* =====================================================
          LATEST REPORT + AI DIET
      ====================================================== */}

      <section className="grid xl:grid-cols-2 gap-5">
        {/* Latest Report */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-blue-100 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-blue-600">
                Medical reports
              </p>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Latest Report
              </h2>
            </div>

            <Link
              to="/reports"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {data.latestReport ? (
            <div className="rounded-2xl border border-blue-100 dark:border-slate-800 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText size={21} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      Latest Health Analysis
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      AI-analyzed medical report
                    </p>
                  </div>
                </div>

                <RiskBadge level={data.latestReport.riskLevel} />
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-6 mt-5">
                {data.latestReport.summary}
              </p>

              <Link
                to="/reports"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-semibold text-sm hover:bg-blue-100 dark:hover:bg-blue-950/50 transition"
              >
                View full analysis
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-8 text-center">
              <FileText size={34} className="mx-auto text-blue-300" />

              <h3 className="font-semibold text-slate-700 dark:text-white mt-4">
                No reports analyzed yet
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Upload your first medical report to get an AI-powered
                explanation.
              </p>

              <Link
                to="/reports"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
              >
                <UploadCloud size={16} />
                Upload Report
              </Link>
            </div>
          )}
        </div>

        {/* AI Diet */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 rounded-3xl p-6 text-white shadow-xl shadow-blue-900/20">
          <div className="absolute right-[-60px] top-[-60px] w-56 h-56 rounded-full bg-cyan-400/20 blur-3xl" />

          <div className="absolute left-[-80px] bottom-[-100px] w-64 h-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative">
            <div className="flex items-start justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-blue-500/20 text-cyan-300 flex items-center justify-center mb-4 border border-blue-400/20">
                  <Sparkles size={22} />
                </div>

                <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">
                  AI wellness
                </p>

                <h2 className="text-xl font-bold mt-1">
                  Personalized Diet Suggestions
                </h2>
              </div>

              <div className="hidden sm:flex w-10 h-10 rounded-xl bg-white/5 items-center justify-center">
                <Pill size={19} />
              </div>
            </div>

            <p className="text-sm text-blue-100/80 leading-6 mt-4 min-h-[72px] whitespace-pre-line">
              {diet ||
                "Generate personalized diet notes based on your health profile and available health information."}
            </p>

            <button
              onClick={loadDiet}
              disabled={dietLoading}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition disabled:opacity-60 shadow-lg shadow-blue-950/30"
            >
              {dietLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  {diet ? "Regenerate Suggestions" : "Generate Suggestions"}
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-xs text-blue-200/60 mt-5">
              <ShieldCheck size={14} />
              AI-generated guidance for informational purposes.
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          FOOTER STATUS
      ====================================================== */}

      <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-6 pb-2">
        <ShieldCheck size={14} className="text-blue-500" />
        NexaCare AI securely organizes your health information.
      </div>
    </Layout>
  );
};

export default Dashboard;
