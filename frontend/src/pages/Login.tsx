import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import {
  HeartPulse,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Activity,
} from "lucide-react";

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Login through AuthContext. This stores the access/refresh tokens.
      await login(email.trim().toLowerCase(), password);

      // Fetch the authenticated user so we can route by role.
      // This avoids relying on a separate localStorage "user" value.
      const { data } = await api.get("/auth/me");
      const loggedInUser = data.user;

      console.log("LOGIN SUCCESS:", {
        name: loggedInUser?.name,
        email: loggedInUser?.email,
        role: loggedInUser?.role,
      });

      if (loggedInUser?.role === "doctor") {
        navigate("/doctor-dashboard", { replace: true });
      } else if (loggedInUser?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err: any) {
      console.error("LOGIN FRONTEND ERROR:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Login failed. Please check your credentials and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/60 to-cyan-50">
      {/* =====================================================
          BACKGROUND EFFECTS
      ===================================================== */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-cyan-300/20 blur-3xl" />

      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-200/20 blur-3xl" />

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 shadow-[0_30px_80px_rgba(30,64,175,0.14)] backdrop-blur-xl lg:grid-cols-2">
          {/* =================================================
              LEFT PREMIUM BRAND PANEL
          ================================================= */}

          <div className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            {/* Decorative circles */}

            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

            <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10">
              {/* Logo */}

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 shadow-lg backdrop-blur-md">
                  <HeartPulse size={25} />
                </div>

                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">
                    NexaCare AI
                  </h1>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                    Smart Healthcare
                  </p>
                </div>
              </div>

              {/* Main message */}

              <div className="mt-20">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                  <Sparkles size={14} />
                  AI-Powered Healthcare
                </div>

                <h2 className="max-w-md text-4xl font-extrabold leading-tight">
                  Your health.
                  <br />
                  <span className="text-cyan-200">Smarter with AI.</span>
                </h2>

                <p className="mt-5 max-w-md text-sm leading-7 text-white/75">
                  Understand your medical reports, track your health, connect
                  with doctors and get intelligent healthcare guidance — all in
                  one secure platform.
                </p>
              </div>

              {/* Feature cards */}

              <div className="mt-10 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <Activity size={19} className="mb-2 text-cyan-200" />

                  <p className="text-sm font-bold">AI Health Insights</p>

                  <p className="mt-1 text-[10px] text-white/60">
                    Personalized analysis
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <ShieldCheck size={19} className="mb-2 text-cyan-200" />

                  <p className="text-sm font-bold">Secure & Private</p>

                  <p className="mt-1 text-[10px] text-white/60">
                    Your data stays protected
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 text-xs text-white/50">
              © 2026 NexaCare AI • Intelligent Healthcare Platform
            </div>
          </div>

          {/* =================================================
              RIGHT LOGIN PANEL
          ================================================= */}

          <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-md">
              {/* Mobile Logo */}

              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                  <HeartPulse size={22} />
                </div>

                <div>
                  <h1 className="bg-gradient-to-r from-blue-700 to-cyan-500 bg-clip-text text-xl font-extrabold text-transparent">
                    NexaCare AI
                  </h1>

                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-slate-400">
                    Smart Healthcare
                  </p>
                </div>
              </div>

              {/* Heading */}

              <div className="mb-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
                  <Sparkles size={13} />
                  Welcome back
                </div>

                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                  Sign in to your account
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Access your personalized health dashboard and AI-powered
                  healthcare tools.
                </p>
              </div>

              {/* Error */}

              {error && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                  <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />

                  <p>{error}</p>
                </div>
              )}

              {/* =================================================
                  LOGIN FORM
              ================================================= */}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Email Address
                  </label>

                  <div className="group relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-600"
                    />

                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="
                        w-full rounded-2xl
                        border border-slate-200
                        bg-slate-50
                        py-3.5 pl-11 pr-4
                        text-sm text-slate-800
                        outline-none
                        transition
                        placeholder:text-slate-400
                        hover:border-blue-200
                        focus:border-blue-500
                        focus:bg-white
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />
                  </div>
                </div>

                {/* Password */}

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                      Password
                    </label>

                    <button
                      type="button"
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="group relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-600"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="
                        w-full rounded-2xl
                        border border-slate-200
                        bg-slate-50
                        py-3.5 pl-11 pr-12
                        text-sm text-slate-800
                        outline-none
                        transition
                        placeholder:text-slate-400
                        hover:border-blue-200
                        focus:border-blue-500
                        focus:bg-white
                        focus:ring-4
                        focus:ring-blue-100
                      "
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="
                        absolute right-3 top-1/2
                        flex -translate-y-1/2
                        h-8 w-8 items-center justify-center
                        rounded-lg
                        text-slate-400
                        transition
                        hover:bg-blue-50
                        hover:text-blue-600
                      "
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Sign In */}

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    group flex w-full items-center
                    justify-center gap-2
                    rounded-2xl
                    bg-gradient-to-r
                    from-blue-600
                    via-blue-600
                    to-cyan-500
                    py-3.5
                    text-sm font-bold
                    text-white
                    shadow-lg
                    shadow-blue-500/25
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:shadow-xl
                    hover:shadow-blue-500/30
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* Secure Login */}

              <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
                <ShieldCheck size={14} className="text-emerald-500" />
                Secure login • Your information is protected
              </div>

              {/* Register */}

              <div className="mt-7 border-t border-slate-100 pt-6 text-center">
                <p className="text-sm text-slate-500">
                  Don't have an account?{" "}
                  <Link
                    to="/register"
                    className="font-bold text-blue-600 transition hover:text-cyan-600"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
