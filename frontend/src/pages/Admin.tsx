import React, { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";

import {
  ShieldCheck,
  Users,
  Stethoscope,
  FileText,
  CalendarClock,
  MessageSquare,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock3,
  MapPin,
  Mail,
  UserCheck,
  Activity,
  XCircle,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

interface Doctor {
  _id: string;

  user?: {
    _id?: string;
    name?: string;
    email?: string;
  };

  specialty?: string;
  hospital?: string;
  city?: string;
  isVerified?: boolean;
  isActive?: boolean;
  experienceYears?: number;
  feeINR?: number;
  rating?: number;
}

interface Analytics {
  totalUsers?: number;
  totalDoctors?: number;
  totalReports?: number;
  totalAppointments?: number;
  totalChats?: number;
}

interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  role?: "patient" | "doctor" | "admin" | string;
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/* ============================================================
   ADMIN PANEL
============================================================ */

const Admin: React.FC = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [doctorFilter, setDoctorFilter] = useState<
    "all" | "verified" | "pending"
  >("all");

  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<
    "all" | "patient" | "doctor" | "admin"
  >("all");
  const [userStatusFilter, setUserStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [userActionLoading, setUserActionLoading] = useState<string | null>(
    null,
  );

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* ============================================================
     LOAD ADMIN DATA
  ============================================================ */

  const load = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [analyticsResponse, doctorsResponse, usersResponse] =
        await Promise.all([
          api.get("/admin/analytics"),
          api.get("/admin/doctors"),
          api.get("/admin/users"),
        ]);

      setAnalytics(analyticsResponse.data || {});
      setDoctors(doctorsResponse.data?.doctors || []);
      setUsers(usersResponse.data?.users || []);
    } catch (err: any) {
      console.error("Admin panel error:", err);

      setError(
        err.response?.data?.message || "Unable to load admin panel data.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* ============================================================
     INITIAL LOAD
  ============================================================ */

  useEffect(() => {
    load();
  }, []);

  /* ============================================================
     VERIFY DOCTOR
  ============================================================ */

  const verify = async (id: string) => {
    try {
      setVerifyingId(id);
      setError("");
      setSuccessMessage("");

      await api.patch(`/admin/doctors/${id}/verify`);

      setDoctors((currentDoctors) =>
        currentDoctors.map((doctor) =>
          doctor._id === id
            ? {
                ...doctor,
                isVerified: true,
              }
            : doctor,
        ),
      );

      setSuccessMessage("Doctor verified successfully.");

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (err: any) {
      console.error("Doctor verification error:", err);

      setError(err.response?.data?.message || "Unable to verify doctor.");
    } finally {
      setVerifyingId(null);
    }
  };

  /* ============================================================
     DOCTOR COUNTS
  ============================================================ */

  const verifiedDoctors = useMemo(
    () => doctors.filter((doctor) => doctor.isVerified).length,
    [doctors],
  );

  const pendingDoctors = useMemo(
    () => doctors.filter((doctor) => !doctor.isVerified).length,
    [doctors],
  );

  /* ============================================================
     FILTER DOCTORS
  ============================================================ */

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesSearch =
        !query ||
        [
          doctor.user?.name,
          doctor.user?.email,
          doctor.specialty,
          doctor.hospital,
          doctor.city,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesFilter =
        doctorFilter === "all" ||
        (doctorFilter === "verified" && doctor.isVerified) ||
        (doctorFilter === "pending" && !doctor.isVerified);

      return matchesSearch && matchesFilter;
    });
  }, [doctors, search, doctorFilter]);

  /* ============================================================
     USER MANAGEMENT
  ============================================================ */

  const userCounts = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((user) => user.isActive !== false).length,
      inactive: users.filter((user) => user.isActive === false).length,
      patients: users.filter((user) => user.role === "patient").length,
      doctors: users.filter((user) => user.role === "doctor").length,
      admins: users.filter((user) => user.role === "admin").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        [user.name, user.email]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesRole =
        userRoleFilter === "all" || user.role === userRoleFilter;

      const matchesStatus =
        userStatusFilter === "all" ||
        (userStatusFilter === "active" && user.isActive !== false) ||
        (userStatusFilter === "inactive" && user.isActive === false);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, userSearch, userRoleFilter, userStatusFilter]);

  const setUserActive = async (user: AdminUser, isActive: boolean) => {
    try {
      setUserActionLoading(user._id);
      setError("");
      setSuccessMessage("");

      const { data } = await api.patch(`/admin/users/${user._id}/active`, {
        isActive,
      });

      const updatedUser = data?.user || { ...user, isActive };

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser._id === user._id
            ? { ...currentUser, ...updatedUser, isActive }
            : currentUser,
        ),
      );

      setSelectedUser((currentUser) =>
        currentUser?._id === user._id
          ? { ...currentUser, ...updatedUser, isActive }
          : currentUser,
      );

      setSuccessMessage(
        `${user.name || "User"} ${isActive ? "activated" : "deactivated"} successfully.`,
      );

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      console.error("User status update error:", err);
      setError(
        err.response?.data?.message ||
          `Unable to ${isActive ? "activate" : "deactivate"} user.`,
      );
    } finally {
      setUserActionLoading(null);
    }
  };

  const roleLabel = (role?: string) => {
    const value = String(role || "patient").toLowerCase();
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const roleBadgeClass = (role?: string) => {
    switch (String(role || "patient").toLowerCase()) {
      case "doctor":
        return "bg-cyan-50 text-cyan-700";
      case "admin":
        return "bg-violet-50 text-violet-700";
      default:
        return "bg-blue-50 text-blue-700";
    }
  };

  const formatUserDate = (date?: string) => {
    if (!date) return "Not available";
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "Not available";
    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ============================================================
     STATS
  ============================================================ */

  const stats = [
    {
      label: "Total Patients",
      value: analytics?.totalUsers ?? userCounts.patients,
      icon: Users,
      description: "Registered platform users",
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Doctors",
      value: analytics?.totalDoctors ?? 0,
      icon: Stethoscope,
      description: "Healthcare professionals",
      iconClass: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Reports Analyzed",
      value: analytics?.totalReports ?? 0,
      icon: FileText,
      description: "Processed medical reports",
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Appointments",
      value: analytics?.totalAppointments ?? 0,
      icon: CalendarClock,
      description: "Platform appointments",
      iconClass: "bg-violet-50 text-violet-600",
    },
    {
      label: "AI Chat Messages",
      value: analytics?.totalChats ?? 0,
      icon: MessageSquare,
      description: "AI conversations",
      iconClass: "bg-emerald-50 text-emerald-600",
    },
  ];

  /* ============================================================
     LOADING STATE
  ============================================================ */

  if (loading && !analytics) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <RefreshCw size={24} className="animate-spin" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-800">
              Loading Admin Panel
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Fetching platform analytics, doctors and users...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen">
        {/* ======================================================
            HERO
        ====================================================== */}

        <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white shadow-xl shadow-blue-200/40 md:p-8">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">
                  <ShieldCheck size={28} />
                </div>

                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                  Administration
                </p>

                <h1 className="mt-1 text-3xl font-bold md:text-4xl">
                  Admin Dashboard
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
                  Monitor NexaCare AI, review platform activity, and manage
                  doctor verification.
                </p>
              </div>

              <button
                type="button"
                onClick={() => load(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center gap-2 text-white/70">
                  <UserCheck size={15} />
                  <span className="text-xs font-semibold">
                    Verified Doctors
                  </span>
                </div>

                <p className="mt-2 text-2xl font-bold">{verifiedDoctors}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center gap-2 text-white/70">
                  <Clock3 size={15} />
                  <span className="text-xs font-semibold">
                    Pending Verification
                  </span>
                </div>

                <p className="mt-2 text-2xl font-bold">{pendingDoctors}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center gap-2 text-white/70">
                  <Activity size={15} />
                  <span className="text-xs font-semibold">System Status</span>
                </div>

                <p className="mt-2 text-2xl font-bold">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4">
            <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />

            <div className="flex-1">
              <p className="text-sm font-semibold text-red-700">
                Admin Panel Error
              </p>

              <p className="mt-1 text-xs text-red-600">{error}</p>
            </div>

            <button
              type="button"
              onClick={() => load(true)}
              className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-red-600 shadow-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* ======================================================
            SUCCESS
        ====================================================== */}

        {successMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            <CheckCircle2 size={18} />
            {successMessage}
          </div>
        )}

        {/* ======================================================
            ANALYTICS
        ====================================================== */}

        <div className="mb-8">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-500">
              Platform Overview
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Healthcare Network Analytics
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {stats.map(
              ({ label, value, icon: Icon, description, iconClass }) => (
                <div
                  key={label}
                  className="group rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg hover:shadow-blue-100/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${iconClass}`}
                    >
                      <Icon size={21} />
                    </div>

                    <Activity
                      size={15}
                      className="text-slate-200 transition group-hover:text-blue-300"
                    />
                  </div>

                  <p className="mt-5 text-2xl font-bold text-slate-900">
                    {value}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {label}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {description}
                  </p>
                </div>
              ),
            )}
          </div>
        </div>

        {/* ======================================================
            DOCTOR MANAGEMENT
        ====================================================== */}

        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-500">
                Doctor Management
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Doctor Verification
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Review healthcare professionals registered on the platform.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                {verifiedDoctors} Verified
              </span>

              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                {pendingDoctors} Pending
              </span>
            </div>
          </div>

          {/* SEARCH + FILTER */}

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search doctor by name, email, specialty, hospital or city..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <select
              value={doctorFilter}
              onChange={(event) =>
                setDoctorFilter(
                  event.target.value as "all" | "verified" | "pending",
                )
              }
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Doctors</option>

              <option value="verified">Verified</option>

              <option value="pending">Pending</option>
            </select>
          </div>

          {/* DOCTOR LIST */}

          <div className="mt-6">
            {filteredDoctors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
                <Stethoscope size={28} className="mx-auto text-slate-300" />

                <h3 className="mt-4 text-base font-bold text-slate-700">
                  No doctors found
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Try changing the search or verification filter.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDoctors.map((doctor) => {
                  const isVerified = Boolean(doctor.isVerified);

                  const isVerifying = verifyingId === doctor._id;

                  return (
                    <div
                      key={doctor._id}
                      className="group rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-blue-100 hover:bg-white hover:shadow-md"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        {/* DOCTOR INFO */}

                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-sm font-bold text-white shadow-md">
                            {(doctor.user?.name || "D").charAt(0).toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-bold text-slate-900">
                                {doctor.user?.name || "Doctor"}
                              </h3>

                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                                  <CheckCircle2 size={11} />
                                  Verified
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                  <Clock3 size={11} />
                                  Pending
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Mail size={12} />
                                {doctor.user?.email || "No email"}
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <Stethoscope size={12} />
                                {doctor.specialty || "Specialty not available"}
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <MapPin size={12} />
                                {doctor.city || "City not available"}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap gap-2">
                              {doctor.hospital && (
                                <span className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 shadow-sm">
                                  {doctor.hospital}
                                </span>
                              )}

                              {doctor.experienceYears != null && (
                                <span className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 shadow-sm">
                                  {doctor.experienceYears} years experience
                                </span>
                              )}

                              {doctor.rating != null && (
                                <span className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 shadow-sm">
                                  ⭐ {doctor.rating}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* ACTION */}

                        <div className="flex shrink-0 items-center justify-between gap-3 lg:justify-end">
                          {!isVerified ? (
                            <button
                              type="button"
                              onClick={() => verify(doctor._id)}
                              disabled={isVerifying}
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isVerifying ? (
                                <>
                                  <RefreshCw
                                    size={14}
                                    className="animate-spin"
                                  />
                                  Verifying...
                                </>
                              ) : (
                                <>
                                  <ShieldCheck size={14} />
                                  Verify Doctor
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Verification Complete
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RESULTS COUNT */}

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-600">
                {filteredDoctors.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-600">{doctors.length}</span>{" "}
              doctors
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDoctorFilter("all");
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* ======================================================
            USER MANAGEMENT
        ====================================================== */}

        <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-500">
                User Management
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Platform Users
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Search, review and manage registered platform accounts.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                {userCounts.total} Users
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                {userCounts.active} Active
              </span>
              <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                {userCounts.inactive} Inactive
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
                placeholder="Search user by name or email..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <select
              value={userRoleFilter}
              onChange={(event) =>
                setUserRoleFilter(
                  event.target.value as "all" | "patient" | "doctor" | "admin",
                )
              }
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Roles</option>
              <option value="patient">Patients</option>
              <option value="doctor">Doctors</option>
              <option value="admin">Admins</option>
            </select>

            <select
              value={userStatusFilter}
              onChange={(event) =>
                setUserStatusFilter(
                  event.target.value as "all" | "active" | "inactive",
                )
              }
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setUserSearch("");
                setUserRoleFilter("all");
                setUserStatusFilter("all");
              }}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
            >
              Reset
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-blue-50/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-blue-500">
                Patients
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-900">
                {userCounts.patients}
              </p>
            </div>
            <div className="rounded-2xl bg-cyan-50/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-cyan-600">
                Doctors
              </p>
              <p className="mt-2 text-2xl font-bold text-cyan-900">
                {userCounts.doctors}
              </p>
            </div>
            <div className="rounded-2xl bg-violet-50/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-violet-600">
                Admins
              </p>
              <p className="mt-2 text-2xl font-bold text-violet-900">
                {userCounts.admins}
              </p>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100">
            <div className="hidden grid-cols-[1.4fr_1.6fr_0.8fr_0.8fr_0.9fr] gap-4 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-slate-400 md:grid">
              <span>User</span>
              <span>Email</span>
              <span>Role</span>
              <span>Status</span>
              <span className="text-right">Action</span>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="p-10 text-center">
                <Users size={30} className="mx-auto text-slate-300" />
                <h3 className="mt-4 text-base font-bold text-slate-700">
                  No users found
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const active = user.isActive !== false;
                  const actionLoading = userActionLoading === user._id;

                  return (
                    <div
                      key={user._id}
                      className="grid gap-4 p-4 transition hover:bg-blue-50/30 md:grid-cols-[1.4fr_1.6fr_0.8fr_0.8fr_0.9fr] md:items-center"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedUser(user)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-sm font-bold text-white">
                          {(user.name || "U").charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-slate-900">
                            {user.name || "Unnamed User"}
                          </span>
                          <span className="block truncate text-xs text-slate-400">
                            Joined {formatUserDate(user.createdAt)}
                          </span>
                        </span>
                      </button>

                      <div className="truncate text-sm text-slate-600">
                        {user.email || "No email"}
                      </div>

                      <div>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${roleBadgeClass(user.role)}`}
                        >
                          {roleLabel(user.role)}
                        </span>
                      </div>

                      <div>
                        <span
                          className={
                            active
                              ? "inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700"
                              : "inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-700"
                          }
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-red-500"}`}
                          />
                          {active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="flex items-center justify-start gap-2 md:justify-end">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => setUserActive(user, !active)}
                          disabled={actionLoading}
                          className={
                            active
                              ? "rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                              : "rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                          }
                        >
                          {actionLoading
                            ? "Updating..."
                            : active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">
              Showing {filteredUsers.length} of {users.length} users
            </p>
            <p className="text-xs text-slate-400">
              Status changes are saved immediately.
            </p>
          </div>
        </section>

        {/* ======================================================
            USER DETAILS MODAL
        ====================================================== */}

        {selectedUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold backdrop-blur">
                      {(selectedUser.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                        User Profile
                      </p>
                      <h3 className="mt-1 text-xl font-bold">
                        {selectedUser.name || "Unnamed User"}
                      </h3>
                      <span className="mt-2 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white">
                        {roleLabel(selectedUser.role)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="space-y-4 p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Email
                    </p>
                    <p className="mt-2 break-all text-sm font-semibold text-slate-800">
                      {selectedUser.email || "Not available"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Account Status
                    </p>
                    <p
                      className={`mt-2 text-sm font-bold ${selectedUser.isActive === false ? "text-red-600" : "text-emerald-600"}`}
                    >
                      {selectedUser.isActive === false ? "Inactive" : "Active"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Joined
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {formatUserDate(selectedUser.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Verification
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {selectedUser.isVerified === true
                        ? "Verified"
                        : "Not marked verified"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setUserActive(
                        selectedUser,
                        selectedUser.isActive === false,
                      )
                    }
                    disabled={userActionLoading === selectedUser._id}
                    className={
                      selectedUser.isActive === false
                        ? "rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                        : "rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                    }
                  >
                    {userActionLoading === selectedUser._id
                      ? "Updating..."
                      : selectedUser.isActive === false
                        ? "Activate User"
                        : "Deactivate User"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Admin;
