import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  CalendarDays,
  Mail,
  ArrowRight,
  RefreshCw,
  UserRound,
  Clock3,
  X,
  Phone,
  HeartPulse,
  Activity,
  ShieldCheck,
  Cigarette,
  Wine,
  Moon,
  Dumbbell,
  AlertTriangle,
  Pill,
  CheckCircle2,
  RotateCcw,
  XCircle,
  UserX,
  MessageCircle,
  FileText,
  Eye,
  TrendingUp,
} from "lucide-react";

import api from "../api/client";
import Layout from "../components/Layout";

interface Lifestyle {
  smoker?: boolean;
  alcohol?: boolean;
  exerciseFrequencyPerWeek?: number;
  avgSleepHours?: number;
}

interface EmergencyContact {
  name?: string;
  phone?: string;
  relation?: string;
}

interface PatientProfile {
  heightCm?: number | null;
  weightKg?: number | null;
  bloodGroup?: string;
  allergies?: string[];
  chronicConditions?: string[];
  lifestyle?: Lifestyle;
}

interface TimelineAppointment {
  _id: string;
  patient?: { _id?: string; name?: string; email?: string };
  doctor?: { _id?: string; name?: string };
  date?: string;
  slot?: string;
  mode?: string;
  status?: string;
  reasonForVisit?: string;
  reason?: string;
  notes?: string;
  prescription?: {
    medicines?: {
      name?: string;
      dosage?: string;
      frequency?: string;
      durationDays?: number;
    }[];
    advice?: string;
    issuedAt?: string;
  };
  followUpDate?: string;
  createdAt?: string;
}

interface MedicalReport {
  _id: string;
  originalFileName?: string;
  reportTitle?: string;
  patientName?: string;
  reportDate?: string;
  aiSummary?: string;
  keyFindings?: string[];
  abnormalValues?: {
    parameter?: string;
    value?: string;
    normalRange?: string;
    severity?: "low" | "moderate" | "high";
    explanation?: string;
  }[];
  normalValues?: {
    parameter?: string;
    value?: string;
    normalRange?: string;
  }[];
  riskLevel?: "healthy" | "low" | "medium" | "high";
  riskConfidence?: number;
  riskReasoning?: string;
  recommendedNextSteps?: string;
  healthScoreAtUpload?: number;
  errorMessage?: string;
  status?: "processing" | "completed" | "failed";
  createdAt?: string;
  storedFileName?: string;
  fileType?: string;
}

interface Patient {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  dob?: string | null;
  gender?: string;
  profile?: PatientProfile;
  emergencyContacts?: EmergencyContact[];
  isVerified?: boolean;
  isActive?: boolean;
  appointmentCount: number;
  lastAppointment?: string;
  lastAppointmentStatus?: string;
}

const PatientRecords: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [timelineAppointments, setTimelineAppointments] = useState<
    TimelineAppointment[]
  >([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineError, setTimelineError] = useState("");
  const [medicalReports, setMedicalReports] = useState<MedicalReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState("");
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(
    null,
  );

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/doctors/patients");
      setPatients(data.patients || []);
    } catch (err: any) {
      console.error("Patient records error:", err);
      setError(
        err.response?.data?.message || "Unable to load patient records.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient?._id) {
      setTimelineAppointments([]);
      setTimelineError("");
      return;
    }

    const loadPatientTimeline = async () => {
      try {
        setTimelineLoading(true);
        setTimelineError("");

        const { data } = await api.get("/appointments");
        const allAppointments: TimelineAppointment[] =
          data.appointments || data.data || [];

        const patientAppointments = allAppointments
          .filter(
            (appointment) => appointment.patient?._id === selectedPatient._id,
          )
          .sort((a, b) => {
            const dateA = new Date(a.date || a.createdAt || 0).getTime();
            const dateB = new Date(b.date || b.createdAt || 0).getTime();
            return dateB - dateA;
          });

        setTimelineAppointments(patientAppointments);
      } catch (err: any) {
        console.error("Patient timeline error:", err);
        setTimelineAppointments([]);
        setTimelineError(
          err.response?.data?.message ||
            "Unable to load the patient's health timeline.",
        );
      } finally {
        setTimelineLoading(false);
      }
    };

    loadPatientTimeline();
  }, [selectedPatient?._id]);

  useEffect(() => {
    if (!selectedPatient?._id) {
      setMedicalReports([]);
      setReportsError("");
      setSelectedReport(null);
      return;
    }

    const loadPatientReports = async () => {
      try {
        setReportsLoading(true);
        setReportsError("");

        const { data } = await api.get(
          `/reports/doctor/patients/${selectedPatient._id}`,
        );

        setMedicalReports(data.reports || []);
      } catch (err: any) {
        console.error("Patient medical reports error:", err);
        setMedicalReports([]);
        setReportsError(
          err.response?.data?.message ||
            "Unable to load the patient's medical reports.",
        );
      } finally {
        setReportsLoading(false);
      }
    };

    loadPatientReports();
  }, [selectedPatient?._id]);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return patients;

    return patients.filter((patient) =>
      [patient.name, patient.email, patient.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [patients, search]);

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "Not available";

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const calculateAge = (dob?: string | null) => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) age--;
    return age >= 0 ? age : null;
  };

  const calculateBMI = (heightCm?: number | null, weightKg?: number | null) => {
    if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
    const heightM = heightCm / 100;
    return (weightKg / (heightM * heightM)).toFixed(1);
  };

  const getStatus = (status?: string) => {
    switch (String(status || "").toLowerCase()) {
      case "completed":
        return {
          label: "Completed",
          className: "bg-emerald-50 text-emerald-700",
        };
      case "cancelled":
        return { label: "Cancelled", className: "bg-red-50 text-red-600" };
      case "rescheduled":
        return {
          label: "Rescheduled",
          className: "bg-indigo-50 text-indigo-700",
        };
      case "no_show":
        return { label: "No Show", className: "bg-slate-100 text-slate-600" };
      default:
        return { label: "Scheduled", className: "bg-blue-50 text-blue-700" };
    }
  };

  const getTimelineStatus = (status?: string) => {
    const value = String(status || "scheduled").toLowerCase();

    if (value === "completed") {
      return {
        label: "Completed",
        dot: "bg-emerald-500",
        icon: CheckCircle2,
        iconClass: "text-emerald-600",
        card: "border-emerald-100 bg-emerald-50/40",
      };
    }

    if (value === "cancelled") {
      return {
        label: "Cancelled",
        dot: "bg-red-500",
        icon: XCircle,
        iconClass: "text-red-600",
        card: "border-red-100 bg-red-50/40",
      };
    }

    if (value === "rescheduled") {
      return {
        label: "Rescheduled",
        dot: "bg-indigo-500",
        icon: RotateCcw,
        iconClass: "text-indigo-600",
        card: "border-indigo-100 bg-indigo-50/40",
      };
    }

    if (value === "no_show") {
      return {
        label: "No Show",
        dot: "bg-slate-500",
        icon: UserX,
        iconClass: "text-slate-600",
        card: "border-slate-200 bg-slate-50",
      };
    }

    return {
      label: "Scheduled",
      dot: "bg-blue-500",
      icon: Clock3,
      iconClass: "text-blue-600",
      card: "border-blue-100 bg-blue-50/40",
    };
  };

  const getModeLabel = (mode?: string) => {
    const value = String(mode || "").toLowerCase();
    if (value === "video") return "Video Consultation";
    if (value === "audio") return "Audio Consultation";
    if (value === "in_person" || value === "in-person") return "In-Person";
    return mode ? String(mode) : "Consultation";
  };

  const timelineEvents = useMemo(() => {
    const events: {
      id: string;
      date: string;
      title: string;
      description: string;
      meta?: string;
      kind: "appointment" | "prescription" | "followup";
      status?: string;
      icon: React.ComponentType<{ size?: number; className?: string }>;
    }[] = [];

    for (const appointment of timelineAppointments) {
      const appointmentDate = appointment.date || appointment.createdAt;
      if (appointmentDate) {
        const status = getTimelineStatus(appointment.status);
        events.push({
          id: `${appointment._id}-appointment`,
          date: appointmentDate,
          title: "Doctor consultation",
          description:
            appointment.reasonForVisit ||
            appointment.reason ||
            "General medical consultation",
          meta: `${appointment.slot || "Time not specified"} • ${getModeLabel(appointment.mode)} • ${status.label}`,
          kind: "appointment",
          status: status.label,
          icon: CalendarDays,
        });
      }

      if (appointment.prescription?.issuedAt) {
        const medicineCount = appointment.prescription.medicines?.length || 0;
        events.push({
          id: `${appointment._id}-prescription`,
          date: appointment.prescription.issuedAt,
          title: "Prescription issued",
          description:
            medicineCount > 0
              ? `${medicineCount} medicine${medicineCount > 1 ? "s" : ""} prescribed`
              : "Doctor prescription added",
          meta: appointment.doctor?.name
            ? `By ${appointment.doctor.name}`
            : "Doctor prescription",
          kind: "prescription",
          icon: Pill,
        });
      }

      if (appointment.followUpDate) {
        events.push({
          id: `${appointment._id}-followup`,
          date: appointment.followUpDate,
          title: "Follow-up planned",
          description: "Recommended follow-up date",
          meta: appointment.doctor?.name
            ? `With ${appointment.doctor.name}`
            : "Follow-up appointment",
          kind: "followup",
          icon: MessageCircle,
        });
      }
    }

    return events.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [timelineAppointments]);

  const getReportRisk = (riskLevel?: string) => {
    switch (String(riskLevel || "").toLowerCase()) {
      case "high":
        return {
          label: "Critical",
          className: "bg-red-50 text-red-700 border-red-100",
        };
      case "medium":
        return {
          label: "Attention Needed",
          className: "bg-amber-50 text-amber-700 border-amber-100",
        };
      case "low":
        return {
          label: "Low Risk",
          className: "bg-blue-50 text-blue-700 border-blue-100",
        };
      default:
        return {
          label: "Healthy",
          className: "bg-emerald-50 text-emerald-700 border-emerald-100",
        };
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white shadow-xl shadow-blue-200/40 md:p-8">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="relative">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">
                <Users size={27} />
              </div>
              <h1 className="text-3xl font-bold">Patient Records</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                View and manage patients who have appointments with you.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
                <Users size={14} /> {patients.length} Patients
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle size={17} />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={loadPatients}
                className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-red-600 shadow-sm"
              >
                Retry
              </button>
            </div>
          )}

          <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search patient by name, email or phone..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
              <button
                type="button"
                onClick={loadPatients}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />{" "}
                Refresh
              </button>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Your Patients
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Patients connected through appointments
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600">
              {filteredPatients.length} found
            </span>
          </div>

          {loading && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-3xl border border-slate-100 bg-white p-5"
                >
                  <div className="flex gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-slate-100" />
                    <div className="flex-1 space-y-3">
                      <div className="h-3 w-32 rounded bg-slate-100" />
                      <div className="h-2.5 w-44 rounded bg-slate-100" />
                      <div className="h-2.5 w-24 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredPatients.length === 0 && (
            <div className="rounded-3xl border border-blue-100 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Users size={28} />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-800">
                No patients found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                {search
                  ? "Try searching with another patient name, email or phone."
                  : "Patients will appear here after they book appointments with you."}
              </p>
            </div>
          )}

          {!loading && filteredPatients.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPatients.map((patient) => {
                const status = getStatus(patient.lastAppointmentStatus);
                const bmi = calculateBMI(
                  patient.profile?.heightCm,
                  patient.profile?.weightKg,
                );

                return (
                  <div
                    key={patient._id}
                    className="group rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-bold text-white shadow-lg shadow-blue-100">
                        {patient.name?.charAt(0).toUpperCase() || "P"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-bold text-slate-900">
                          {patient.name || "Patient"}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <Mail size={13} />
                          <span className="truncate">
                            {patient.email || "No email"}
                          </span>
                        </div>
                        {patient.profile?.bloodGroup && (
                          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                            <HeartPulse size={11} /> Blood{" "}
                            {patient.profile.bloodGroup}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="my-5 h-px bg-slate-100" />

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-blue-50/70 p-3">
                        <div className="flex items-center gap-2 text-blue-500">
                          <CalendarDays size={15} />
                          <span className="text-[10px] font-bold uppercase tracking-wide">
                            Appointments
                          </span>
                        </div>
                        <p className="mt-2 text-xl font-bold text-blue-900">
                          {patient.appointmentCount}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Clock3 size={15} />
                          <span className="text-[10px] font-bold uppercase tracking-wide">
                            Last Visit
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-bold text-slate-700">
                          {formatDate(patient.lastAppointment)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-slate-100 bg-white p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          BMI
                        </p>
                        <p className="mt-2 text-sm font-bold text-slate-800">
                          {bmi || "—"}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-100 bg-white p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Gender
                        </p>
                        <p className="mt-2 text-sm font-bold capitalize text-slate-800">
                          {patient.gender || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPatient(patient)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-blue-600"
                    >
                      <UserRound size={15} /> View Full Patient Record{" "}
                      <ArrowRight
                        size={14}
                        className="transition group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="relative shrink-0 bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white">
              <button
                type="button"
                onClick={() => {
                  setSelectedPatient(null);
                  setSelectedReport(null);
                }}
                className="absolute right-4 top-4 rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close patient record"
              >
                <X size={18} />
              </button>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold backdrop-blur">
                  {selectedPatient.name?.charAt(0).toUpperCase() || "P"}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                    Patient Profile
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">
                    {selectedPatient.name}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/75">
                    <span>{selectedPatient.email}</span>
                    {selectedPatient.isActive && (
                      <span className="rounded-full bg-emerald-300/20 px-2 py-1 text-emerald-100">
                        Active
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6">
              <section className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <UserRound size={18} className="text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Basic Information
                  </h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <InfoCard
                    label="Email"
                    value={selectedPatient.email || "Not available"}
                  />
                  <InfoCard
                    label="Phone"
                    value={selectedPatient.phone || "Not available"}
                  />
                  <InfoCard
                    label="Date of Birth"
                    value={formatDate(selectedPatient.dob)}
                  />
                  <InfoCard
                    label="Gender"
                    value={selectedPatient.gender || "Not available"}
                    capitalize
                  />
                </div>
              </section>

              <section className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <HeartPulse size={18} className="text-rose-500" />
                  <h3 className="text-base font-bold text-slate-900">
                    Medical Information
                  </h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <InfoCard
                    label="Age"
                    value={
                      calculateAge(selectedPatient.dob) != null
                        ? `${calculateAge(selectedPatient.dob)} years`
                        : "—"
                    }
                  />
                  <InfoCard
                    label="Blood Group"
                    value={selectedPatient.profile?.bloodGroup || "—"}
                  />
                  <InfoCard
                    label="Height"
                    value={
                      selectedPatient.profile?.heightCm
                        ? `${selectedPatient.profile.heightCm} cm`
                        : "—"
                    }
                  />
                  <InfoCard
                    label="Weight"
                    value={
                      selectedPatient.profile?.weightKg
                        ? `${selectedPatient.profile.weightKg} kg`
                        : "—"
                    }
                  />
                  <InfoCard
                    label="BMI"
                    value={
                      calculateBMI(
                        selectedPatient.profile?.heightCm,
                        selectedPatient.profile?.weightKg,
                      ) || "—"
                    }
                  />
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <TagCard
                    title="Allergies"
                    values={selectedPatient.profile?.allergies || []}
                    empty="No known allergies recorded."
                    tone="amber"
                  />
                  <TagCard
                    title="Chronic Conditions"
                    values={selectedPatient.profile?.chronicConditions || []}
                    empty="No chronic conditions recorded."
                    tone="violet"
                  />
                </div>
              </section>

              <section className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <Activity size={18} className="text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Lifestyle
                  </h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <LifeCard
                    icon={<Cigarette size={16} />}
                    label="Smoking"
                    value={
                      selectedPatient.profile?.lifestyle?.smoker ? "Yes" : "No"
                    }
                  />
                  <LifeCard
                    icon={<Wine size={16} />}
                    label="Alcohol"
                    value={
                      selectedPatient.profile?.lifestyle?.alcohol ? "Yes" : "No"
                    }
                  />
                  <LifeCard
                    icon={<Dumbbell size={16} />}
                    label="Exercise"
                    value={`${selectedPatient.profile?.lifestyle?.exerciseFrequencyPerWeek ?? 0} days / week`}
                  />
                  <LifeCard
                    icon={<Moon size={16} />}
                    label="Sleep"
                    value={`${selectedPatient.profile?.lifestyle?.avgSleepHours ?? 7} hrs`}
                  />
                </div>
              </section>

              {/* HEALTH TIMELINE */}
              <section className="mb-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Activity size={18} className="text-cyan-600" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Health Timeline
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        A chronological view of consultations, prescriptions and
                        follow-ups.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-cyan-50 px-3 py-1.5 text-[10px] font-bold text-cyan-700">
                    {timelineEvents.length} events
                  </span>
                </div>

                {timelineLoading && (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center text-sm text-slate-400">
                    <RefreshCw
                      size={17}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Building health timeline...
                  </div>
                )}

                {!timelineLoading && timelineError && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
                    {timelineError}
                  </div>
                )}

                {!timelineLoading &&
                  !timelineError &&
                  timelineEvents.length === 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center">
                      <Activity size={22} className="mx-auto text-slate-300" />
                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        No timeline events yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Appointments and prescription events will appear here
                        automatically.
                      </p>
                    </div>
                  )}

                {!timelineLoading &&
                  !timelineError &&
                  timelineEvents.length > 0 && (
                    <div className="relative pl-5">
                      <div className="absolute bottom-2 left-[7px] top-2 w-px bg-slate-200" />

                      <div className="space-y-5">
                        {timelineEvents.map((event) => {
                          const Icon = event.icon;
                          const status =
                            event.kind === "appointment"
                              ? getTimelineStatus(event.status)
                              : null;

                          return (
                            <div key={event.id} className="relative">
                              <span
                                className={`absolute -left-[21px] top-6 h-3.5 w-3.5 rounded-full border-4 border-white ${status?.dot || (event.kind === "prescription" ? "bg-violet-500" : "bg-cyan-500")}`}
                              />

                              <div
                                className={`rounded-2xl border p-4 ${status?.card || (event.kind === "prescription" ? "border-violet-100 bg-violet-50/40" : "border-cyan-100 bg-cyan-50/40")}`}
                              >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
                                        <Icon
                                          size={17}
                                          className={
                                            status?.iconClass ||
                                            (event.kind === "prescription"
                                              ? "text-violet-600"
                                              : "text-cyan-600")
                                          }
                                        />
                                      </div>
                                      <div>
                                        <p className="text-sm font-bold text-slate-900">
                                          {event.title}
                                        </p>
                                        <p className="text-[11px] font-medium text-slate-400">
                                          {formatDate(event.date)}
                                        </p>
                                      </div>
                                    </div>

                                    <p className="mt-3 text-sm text-slate-600">
                                      {event.description}
                                    </p>

                                    {event.meta && (
                                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                                        {event.meta}
                                      </p>
                                    )}
                                  </div>

                                  <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-slate-500 shadow-sm">
                                    {event.kind === "appointment"
                                      ? "Consultation"
                                      : event.kind === "prescription"
                                        ? "Prescription"
                                        : "Follow-up"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </section>

              {/* MEDICAL REPORTS */}
              <section className="mb-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-cyan-600" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Medical Reports
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        AI-analyzed reports uploaded by this patient.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-cyan-50 px-3 py-1.5 text-[10px] font-bold text-cyan-700">
                    {medicalReports.length} reports
                  </span>
                </div>

                {reportsLoading && (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center text-sm text-slate-400">
                    <RefreshCw
                      size={17}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading medical reports...
                  </div>
                )}

                {!reportsLoading && reportsError && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
                    {reportsError}
                  </div>
                )}

                {!reportsLoading &&
                  !reportsError &&
                  medicalReports.length === 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center">
                      <FileText size={24} className="mx-auto text-slate-300" />
                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        No medical reports available
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Reports uploaded and analyzed by the patient will appear
                        here.
                      </p>
                    </div>
                  )}

                {!reportsLoading &&
                  !reportsError &&
                  medicalReports.length > 0 && (
                    <div className="space-y-3">
                      {medicalReports.map((report) => {
                        const risk = getReportRisk(report.riskLevel);
                        const completed = report.status === "completed";
                        const failed = report.status === "failed";

                        return (
                          <div
                            key={report._id}
                            className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                          >
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                              <div className="flex min-w-0 gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                                  <FileText size={20} />
                                </div>

                                <div className="min-w-0">
                                  <h4 className="truncate text-sm font-bold text-slate-900">
                                    {report.reportTitle ||
                                      report.originalFileName ||
                                      "Medical Test Report"}
                                  </h4>

                                  <p className="mt-1 text-[11px] text-slate-400">
                                    {formatDate(
                                      report.reportDate || report.createdAt,
                                    )}
                                    {report.originalFileName
                                      ? ` • ${report.originalFileName}`
                                      : ""}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {completed && (
                                  <span
                                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${risk.className}`}
                                  >
                                    {risk.label}
                                  </span>
                                )}

                                {report.status === "processing" && (
                                  <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-indigo-700">
                                    Processing
                                  </span>
                                )}

                                {failed && (
                                  <span className="rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-[10px] font-bold text-red-700">
                                    Analysis Failed
                                  </span>
                                )}
                              </div>
                            </div>

                            {completed && (
                              <>
                                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                  <div className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                      Health Score
                                    </p>
                                    <div className="mt-2 flex items-end gap-1">
                                      <span className="text-xl font-bold text-slate-900">
                                        {typeof report.healthScoreAtUpload ===
                                        "number"
                                          ? report.healthScoreAtUpload
                                          : "—"}
                                      </span>
                                      {typeof report.healthScoreAtUpload ===
                                        "number" && (
                                        <span className="pb-0.5 text-[10px] text-slate-400">
                                          /100
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                      Confidence
                                    </p>
                                    <p className="mt-2 text-sm font-bold text-slate-800">
                                      {typeof report.riskConfidence === "number"
                                        ? `${Math.round(report.riskConfidence)}%`
                                        : "—"}
                                    </p>
                                  </div>

                                  <div className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                      Findings
                                    </p>
                                    <p className="mt-2 text-sm font-bold text-slate-800">
                                      {report.keyFindings?.length || 0}
                                    </p>
                                  </div>
                                </div>

                                {report.aiSummary && (
                                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
                                      AI Summary
                                    </p>
                                    <p className="mt-2 text-xs leading-5 text-slate-600">
                                      {report.aiSummary}
                                    </p>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setSelectedReport(report)}
                                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-blue-600"
                                >
                                  <Eye size={15} />
                                  View Full Analysis
                                </button>
                              </>
                            )}

                            {report.status === "processing" && (
                              <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-indigo-700">
                                <div className="flex items-center gap-2 font-semibold">
                                  <RefreshCw
                                    size={14}
                                    className="animate-spin"
                                  />
                                  AI analysis is still processing.
                                </div>
                              </div>
                            )}

                            {failed && (
                              <div className="mt-4 rounded-xl border border-red-100 bg-red-50/60 p-3 text-xs text-red-700">
                                {report.errorMessage ||
                                  "The report could not be analyzed."}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
              </section>

              <section className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <CalendarDays size={18} className="text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Appointment Summary
                  </h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <InfoCard
                    label="Total Appointments"
                    value={String(selectedPatient.appointmentCount)}
                  />
                  <InfoCard
                    label="Last Visit"
                    value={formatDate(selectedPatient.lastAppointment)}
                  />
                  <StatusCard
                    status={getStatus(selectedPatient.lastAppointmentStatus)}
                  />
                </div>
              </section>

              <section className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <Phone size={18} className="text-red-500" />
                  <h3 className="text-base font-bold text-slate-900">
                    Emergency Contacts
                  </h3>
                </div>
                {selectedPatient.emergencyContacts?.length ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {selectedPatient.emergencyContacts.map((contact, index) => (
                      <div
                        key={`${contact.phone || "contact"}-${index}`}
                        className="rounded-2xl border border-red-100 bg-red-50/60 p-4"
                      >
                        <p className="text-sm font-bold text-slate-900">
                          {contact.name || "Emergency Contact"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {contact.relation || "Relation not specified"}
                        </p>
                        <p className="mt-3 text-sm font-semibold text-red-800">
                          {contact.phone || "Phone not available"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
                    No emergency contacts recorded.
                  </div>
                )}
              </section>

              <section>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                      <ShieldCheck size={17} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-blue-900">
                        Account & Verification
                      </p>
                      <p className="mt-1 text-[11px] text-blue-600">
                        {selectedPatient.isVerified
                          ? "Patient identity is verified."
                          : "Patient identity is not marked as verified."}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-white p-4 md:p-5">
              <button
                type="button"
                onClick={() => {
                  setSelectedPatient(null);
                  setSelectedReport(null);
                }}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-600"
              >
                Close Patient Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          MEDICAL REPORT DETAIL MODAL
      ====================================================== */}

      {selectedReport && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="shrink-0 bg-gradient-to-br from-cyan-700 via-blue-700 to-blue-600 p-6 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                    <FileText size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                      Medical Report Analysis
                    </p>
                    <h3 className="mt-1 truncate text-xl font-bold">
                      {selectedReport.reportTitle ||
                        selectedReport.originalFileName ||
                        "Medical Test Report"}
                    </h3>
                    <p className="mt-1 text-xs text-white/70">
                      {formatDate(
                        selectedReport.reportDate || selectedReport.createdAt,
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                  aria-label="Close report analysis"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Risk Level
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${getReportRisk(selectedReport.riskLevel).className}`}
                  >
                    {getReportRisk(selectedReport.riskLevel).label}
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Health Score
                  </p>
                  <p className="mt-2 flex items-baseline gap-1 text-2xl font-bold text-slate-900">
                    {typeof selectedReport.healthScoreAtUpload === "number"
                      ? selectedReport.healthScoreAtUpload
                      : "—"}
                    {typeof selectedReport.healthScoreAtUpload === "number" && (
                      <span className="text-xs text-slate-400">/100</span>
                    )}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    AI Confidence
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {typeof selectedReport.riskConfidence === "number"
                      ? `${Math.round(selectedReport.riskConfidence)}%`
                      : "—"}
                  </p>
                </div>
              </div>

              {selectedReport.aiSummary && (
                <section className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={17} className="text-blue-600" />
                    <h4 className="text-sm font-bold text-blue-900">
                      AI Summary
                    </h4>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {selectedReport.aiSummary}
                  </p>
                </section>
              )}

              <section className="mt-5">
                <h4 className="text-sm font-bold text-slate-900">
                  Key Findings
                </h4>
                {selectedReport.keyFindings?.length ? (
                  <div className="mt-3 space-y-2">
                    {selectedReport.keyFindings.map((finding, index) => (
                      <div
                        key={`${selectedReport._id}-finding-${index}`}
                        className="rounded-xl border border-slate-100 bg-white p-3 text-sm text-slate-600 shadow-sm"
                      >
                        {finding}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-400">
                    No key findings recorded.
                  </p>
                )}
              </section>

              <section className="mt-5">
                <h4 className="text-sm font-bold text-slate-900">
                  Abnormal Values
                </h4>
                {selectedReport.abnormalValues?.length ? (
                  <div className="mt-3 overflow-x-auto rounded-2xl border border-red-100">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-red-50 text-red-700">
                        <tr>
                          <th className="px-4 py-3 font-bold">Parameter</th>
                          <th className="px-4 py-3 font-bold">Value</th>
                          <th className="px-4 py-3 font-bold">Normal Range</th>
                          <th className="px-4 py-3 font-bold">Severity</th>
                          <th className="px-4 py-3 font-bold">Explanation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedReport.abnormalValues.map((item, index) => (
                          <tr
                            key={`${selectedReport._id}-abnormal-${index}`}
                            className="border-t border-red-50"
                          >
                            <td className="px-4 py-3 font-semibold text-slate-800">
                              {item.parameter || "—"}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {item.value || "—"}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {item.normalRange || "—"}
                            </td>
                            <td className="px-4 py-3 capitalize text-slate-600">
                              {item.severity || "—"}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {item.explanation || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
                    No abnormal values recorded.
                  </p>
                )}
              </section>

              <section className="mt-5">
                <h4 className="text-sm font-bold text-slate-900">
                  Normal Values
                </h4>
                {selectedReport.normalValues?.length ? (
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {selectedReport.normalValues.map((item, index) => (
                      <div
                        key={`${selectedReport._id}-normal-${index}`}
                        className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3"
                      >
                        <p className="text-xs font-bold text-emerald-800">
                          {item.parameter || "Parameter"}
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {item.value || "—"}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Normal range: {item.normalRange || "—"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-400">
                    No normal values recorded.
                  </p>
                )}
              </section>

              {selectedReport.riskReasoning && (
                <section className="mt-5 rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
                  <h4 className="text-sm font-bold text-amber-900">
                    Risk Reasoning
                  </h4>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {selectedReport.riskReasoning}
                  </p>
                </section>
              )}

              {selectedReport.recommendedNextSteps && (
                <section className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
                  <h4 className="text-sm font-bold text-indigo-900">
                    Recommended Next Steps
                  </h4>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {selectedReport.recommendedNextSteps}
                  </p>
                </section>
              )}
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-white p-4">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-600"
              >
                Close Report Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

const InfoCard: React.FC<{
  label: string;
  value: string;
  capitalize?: boolean;
}> = ({ label, value, capitalize }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p
      className={`mt-2 text-sm font-semibold text-slate-800 ${capitalize ? "capitalize" : ""}`}
    >
      {value}
    </p>
  </div>
);

const TagCard: React.FC<{
  title: string;
  values: string[];
  empty: string;
  tone: "amber" | "violet";
}> = ({ title, values, empty, tone }) => {
  const classes =
    tone === "amber"
      ? "border-amber-100 bg-amber-50 text-amber-800"
      : "border-violet-100 bg-violet-50 text-violet-800";
  return (
    <div className={`rounded-2xl border p-4 ${classes}`}>
      <p className="text-[10px] font-bold uppercase tracking-wide">{title}</p>
      {values.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {values.map((item) => (
            <span
              key={item}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm"
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm opacity-70">{empty}</p>
      )}
    </div>
  );
};

const LifeCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
    <div className="flex items-center gap-2 text-slate-500">
      {icon}
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </div>
    <p className="mt-2 text-sm font-bold text-slate-800">{value}</p>
  </div>
);

const StatusCard: React.FC<{
  status: { label: string; className: string };
}> = ({ status }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
      Latest Status
    </p>
    <div className="mt-2">
      <span
        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ${status.className}`}
      >
        {status.label}
      </span>
    </div>
  </div>
);

export default PatientRecords;
