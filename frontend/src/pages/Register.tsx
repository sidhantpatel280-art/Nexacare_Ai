import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  UserRound,
  Stethoscope,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../api/client";

type RegistrationRole = "patient" | "doctor";

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // ============================================================
  // FORM STATE
  // ============================================================

  const [role, setRole] = useState<RegistrationRole>("patient");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ============================================================
  // ROLE CHANGE
  // ============================================================

  const handleRoleChange = (selectedRole: RegistrationRole) => {
    setRole(selectedRole);
    setError("");
  };

  // ============================================================
  // FORM SUBMIT
  // ============================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    // Basic validation
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      // ========================================================
      // PATIENT REGISTRATION
      // ========================================================

      if (role === "patient") {
        await register(name.trim(), email.trim().toLowerCase(), password);

        // Patient dashboard
        navigate("/dashboard");

        return;
      }

      // ========================================================
      // DOCTOR REGISTRATION
      // ========================================================

      const { data } = await api.post("/auth/doctor-register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      // ========================================================
      // SAVE DOCTOR SESSION
      // ========================================================

      if (!data?.accessToken || !data?.user) {
        throw new Error("Invalid doctor registration response");
      }

      localStorage.setItem("accessToken", data.accessToken);

      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      console.log("DOCTOR REGISTERED:", data.user);
      console.log("DOCTOR ROLE:", data.user.role);

      // ========================================================
      // GO TO DOCTOR DASHBOARD
      // ========================================================

      navigate("/doctor-dashboard");
    } catch (err: any) {
      console.error("REGISTRATION ERROR:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* ========================================================
          BACKGROUND DECORATION
      ======================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />

        <div className="absolute -right-24 top-20 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="absolute bottom-[-180px] left-1/3 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(59,130,246,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
      </div>

      {/* ========================================================
          MAIN CONTAINER
      ======================================================== */}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/70 bg-white/70 shadow-[0_30px_90px_rgba(15,23,42,0.14)] backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-900/80 lg:grid-cols-[0.9fr_1.1fr]">
          {/* ====================================================
              LEFT PREMIUM PANEL
          ==================================================== */}

          <div className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            {/* Glow */}
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10">
              {/* Logo */}
              <div className="mb-10 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 shadow-lg ring-1 ring-white/20 backdrop-blur-xl">
                  <HeartPulse size={27} strokeWidth={2.4} />
                </div>

                <div>
                  <div className="text-xl font-extrabold tracking-tight">
                    NexaCare AI
                  </div>

                  <div className="text-[10px] font-semibold tracking-[0.2em] text-white/70">
                    SMART HEALTHCARE
                  </div>
                </div>
              </div>

              {/* Main heading */}
              <div className="max-w-md">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-xl">
                  <Sparkles size={15} />
                  Intelligent healthcare platform
                </div>

                <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
                  Your health.
                  <br />
                  <span className="text-cyan-100">Smarter with AI.</span>
                </h2>

                <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">
                  Create your secure NexaCare AI account and access personalized
                  healthcare tools, consultations, reports, and intelligent
                  health assistance.
                </p>
              </div>

              {/* Features */}
              <div className="mt-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <CheckCircle2 size={18} />
                  </div>

                  <span className="text-sm text-white/85">
                    AI-powered health assistance
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <CheckCircle2 size={18} />
                  </div>

                  <span className="text-sm text-white/85">
                    Secure medical information
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <CheckCircle2 size={18} />
                  </div>

                  <span className="text-sm text-white/85">
                    Personalized healthcare experience
                  </span>
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="relative z-10 mt-12 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold">Privacy First</p>

                <p className="text-xs text-white/60">
                  Your healthcare data stays protected.
                </p>
              </div>
            </div>
          </div>

          {/* ====================================================
              RIGHT REGISTER PANEL
          ==================================================== */}

          <div className="p-6 sm:p-10 lg:p-12">
            {/* Mobile logo */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg">
                <HeartPulse size={24} />
              </div>

              <div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  NexaCare AI
                </div>

                <div className="text-[9px] font-semibold tracking-[0.18em] text-slate-400">
                  SMART HEALTHCARE
                </div>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
                <Sparkles size={13} />
                Welcome to NexaCare AI
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Create your account
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Start your personalized healthcare journey today.
              </p>
            </div>

            {/* ==================================================
                ERROR
            ================================================== */}

            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />

                <span>{error}</span>
              </div>
            )}

            {/* ==================================================
                ROLE SELECTOR
            ================================================== */}

            <div className="mb-7">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  I am registering as
                </label>

                <span className="text-xs text-slate-400">Choose your role</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* PATIENT */}
                <button
                  type="button"
                  onClick={() => handleRoleChange("patient")}
                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                    role === "patient"
                      ? "border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg shadow-blue-500/10 dark:border-blue-400 dark:from-blue-950/60 dark:to-cyan-950/40"
                      : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/70"
                  }`}
                >
                  {role === "patient" && (
                    <div className="absolute right-3 top-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                        <CheckCircle2 size={13} />
                      </div>
                    </div>
                  )}

                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl transition ${
                      role === "patient"
                        ? "bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md"
                        : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <UserRound size={21} />
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Patient
                  </div>

                  <div className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Manage your personal health
                  </div>
                </button>

                {/* DOCTOR */}
                <button
                  type="button"
                  onClick={() => handleRoleChange("doctor")}
                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                    role === "doctor"
                      ? "border-cyan-500 bg-gradient-to-br from-cyan-50 to-blue-50 shadow-lg shadow-cyan-500/10 dark:border-cyan-400 dark:from-cyan-950/50 dark:to-blue-950/40"
                      : "border-slate-200 bg-white hover:border-cyan-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/70"
                  }`}
                >
                  {role === "doctor" && (
                    <div className="absolute right-3 top-3">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-600 text-white">
                        <CheckCircle2 size={13} />
                      </div>
                    </div>
                  )}

                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl transition ${
                      role === "doctor"
                        ? "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md"
                        : "bg-slate-100 text-slate-500 group-hover:bg-cyan-50 group-hover:text-cyan-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <Stethoscope size={21} />
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Doctor
                  </div>

                  <div className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Manage patients & consultations
                  </div>
                </button>
              </div>
            </div>

            {/* ==================================================
                FORM
            ================================================== */}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* FULL NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Full name
                </label>

                <div className="group relative">
                  <UserRound
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-500"
                  />

                  <input
                    required
                    type="text"
                    placeholder={
                      role === "doctor" ? "Dr. Your Name" : "Your full name"
                    }
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Email address
                </label>

                <div className="group relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-500"
                  />

                  <input
                    type="email"
                    required
                    placeholder={
                      role === "doctor"
                        ? "doctor@example.com"
                        : "you@example.com"
                    }
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>

                <div className="group relative">
                  <Lock
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={14} />
                  Password must contain at least 8 characters.
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group relative mt-2 flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                <span className="absolute inset-0 -translate-x-full bg-white/10 transition-transform duration-700 group-hover:translate-x-full" />

                <span className="relative">
                  {loading
                    ? "Creating account..."
                    : role === "doctor"
                      ? "Create Doctor Account"
                      : "Create Patient Account"}
                </span>

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="relative transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* ==================================================
                LOGIN
            ================================================== */}

            <div className="mt-7 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-blue-600 transition hover:text-cyan-600 dark:text-blue-400"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* ==================================================
                FOOTER SECURITY
            ================================================== */}

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={14} />
              <span>Your information is protected by NexaCare AI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
