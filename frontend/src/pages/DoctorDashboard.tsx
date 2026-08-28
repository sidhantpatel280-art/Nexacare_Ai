import React, { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";

import {
  CalendarDays,
  Users,
  Clock3,
  CheckCircle2,
  Video,
  Building2,
  MessageCircle,
  FileText,
  Pill,
  RefreshCw,
  ArrowRight,
  Stethoscope,
  AlertCircle,
  XCircle,
  RotateCcw,
  UserX,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

interface Appointment {
  _id: string;

  patient?: {
    _id?: string;
    name?: string;
    email?: string;
  };

  doctor?: {
    _id?: string;
    name?: string;
  };

  date?: string;
  slot?: string;
  mode?: string;

  status?:
    | "scheduled"
    | "completed"
    | "cancelled"
    | "rescheduled"
    | "no_show"
    | string;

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

/* ============================================================
   STATUS TYPES
============================================================ */

type AppointmentStatus =
  | "scheduled"
  | "completed"
  | "cancelled"
  | "rescheduled"
  | "no_show";

interface PrescriptionMedicineForm {
  name: string;
  dosage: string;
  frequency: string;
  durationDays: string;
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

const DoctorDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [successMessage, setSuccessMessage] = useState("");

  // Reschedule modal state
  const [rescheduleAppointment, setRescheduleAppointment] =
    useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  // Prescription modal state
  const [prescriptionAppointment, setPrescriptionAppointment] =
    useState<Appointment | null>(null);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [prescriptionMedicines, setPrescriptionMedicines] = useState<
    PrescriptionMedicineForm[]
  >([
    {
      name: "",
      dosage: "",
      frequency: "",
      durationDays: "",
    },
  ]);
  const [prescriptionAdvice, setPrescriptionAdvice] = useState("");
  const [prescriptionFollowUpDate, setPrescriptionFollowUpDate] = useState("");

  /* ============================================================
     LOAD APPOINTMENTS
  ============================================================ */

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/appointments");

      setAppointments(data.appointments || data.data || []);
    } catch (err: any) {
      console.error("Doctor dashboard appointment error:", err);

      setError(err.response?.data?.message || "Unable to load appointments.");

      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  /* ============================================================
     CLEAR SUCCESS MESSAGE
  ============================================================ */

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  /* ============================================================
     UPDATE APPOINTMENT STATUS
  ============================================================ */

  const updateAppointmentStatus = async (
    appointmentId: string,
    status: AppointmentStatus,
  ) => {
    try {
      setActionLoading(`${appointmentId}-${status}`);
      setError("");
      setSuccessMessage("");

      await api.patch(`/appointments/${appointmentId}/status`, {
        status,
      });

      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? {
                ...appointment,
                status,
              }
            : appointment,
        ),
      );

      // Refresh from the backend so the dashboard always reflects
      // the real appointment status saved in MongoDB.
      await loadAppointments();

      const messages: Record<AppointmentStatus, string> = {
        scheduled: "Appointment scheduled successfully.",
        completed: "Appointment marked as completed.",
        cancelled: "Appointment cancelled successfully.",
        rescheduled: "Appointment marked for rescheduling.",
        no_show: "Appointment marked as no-show.",
      };

      setSuccessMessage(messages[status]);
    } catch (err: any) {
      console.error("Appointment status update error:", err);

      setError(
        err.response?.data?.message || "Unable to update appointment status.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     RESCHEDULE APPOINTMENT
  ============================================================ */

  const handleReschedule = async () => {
    if (!rescheduleAppointment) return;

    if (!newDate || !newSlot) {
      setError("Please select a new date and time.");
      return;
    }

    try {
      setRescheduleLoading(true);
      setError("");
      setSuccessMessage("");

      console.log("========================================");
      console.log("RESCHEDULE REQUEST");
      console.log("Appointment ID:", rescheduleAppointment._id);
      console.log("Current Date:", rescheduleAppointment.date);
      console.log("Current Slot:", rescheduleAppointment.slot);
      console.log("New Date:", newDate);
      console.log("New Slot:", newSlot);
      console.log("========================================");

      const response = await api.patch(
        `/appointments/${rescheduleAppointment._id}/status`,
        {
          status: "rescheduled",
          date: newDate,
          slot: newSlot,
        },
      );

      console.log("RESCHEDULE RESPONSE:", response.data);

      const updatedAppointment = response.data?.appointment;

      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment._id === rescheduleAppointment._id
            ? {
                ...appointment,
                ...(updatedAppointment || {}),
                status: updatedAppointment?.status || "rescheduled",
                date: updatedAppointment?.date || newDate,
                slot: updatedAppointment?.slot || newSlot,
              }
            : appointment,
        ),
      );

      setSuccessMessage("Appointment rescheduled successfully.");
      setRescheduleAppointment(null);
      setNewDate("");
      setNewSlot("");

      // Always reload from MongoDB after a successful reschedule.
      await loadAppointments();
    } catch (error: any) {
      console.error("Appointment reschedule error:", error);
      console.error("HTTP status:", error?.response?.status);
      console.error("Server response:", error?.response?.data);

      const serverMessage = error?.response?.data?.message;

      if (error?.response?.status === 400) {
        setError(serverMessage || "Invalid reschedule request.");
        return;
      }

      if (error?.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setError("Your session has expired. Please login again.");

        setTimeout(() => {
          window.location.href = "/login";
        }, 800);
        return;
      }

      if (error?.response?.status === 403) {
        setError(
          serverMessage ||
            "You do not have permission to reschedule this appointment.",
        );
        return;
      }

      if (error?.response?.status === 404) {
        setError(
          serverMessage || "Appointment or doctor profile was not found.",
        );
        return;
      }

      if (error?.response?.status === 409) {
        setError(
          serverMessage ||
            "The selected date or time is not available. Please choose another slot.",
        );
        return;
      }

      setError(
        serverMessage || "Unable to reschedule appointment. Please try again.",
      );
    } finally {
      setRescheduleLoading(false);
    }
  };

  /* ============================================================
     PRESCRIPTION HELPERS
  ============================================================ */

  const resetPrescriptionForm = () => {
    setPrescriptionAppointment(null);
    setPrescriptionLoading(false);
    setPrescriptionMedicines([
      {
        name: "",
        dosage: "",
        frequency: "",
        durationDays: "",
      },
    ]);
    setPrescriptionAdvice("");
    setPrescriptionFollowUpDate("");
  };

  const openPrescriptionModal = (appointment: Appointment) => {
    const existingMedicines = appointment.prescription?.medicines || [];

    setError("");
    setSuccessMessage("");
    setPrescriptionAppointment(appointment);
    setPrescriptionMedicines(
      existingMedicines.length
        ? existingMedicines.map((medicine) => ({
            name: medicine.name || "",
            dosage: medicine.dosage || "",
            frequency: medicine.frequency || "",
            durationDays:
              medicine.durationDays !== undefined
                ? String(medicine.durationDays)
                : "",
          }))
        : [
            {
              name: "",
              dosage: "",
              frequency: "",
              durationDays: "",
            },
          ],
    );

    setPrescriptionAdvice(appointment.prescription?.advice || "");
    setPrescriptionFollowUpDate(appointment.followUpDate || "");
  };

  const updatePrescriptionMedicine = (
    index: number,
    field: keyof PrescriptionMedicineForm,
    value: string,
  ) => {
    setPrescriptionMedicines((current) =>
      current.map((medicine, medicineIndex) =>
        medicineIndex === index ? { ...medicine, [field]: value } : medicine,
      ),
    );
  };

  const addPrescriptionMedicine = () => {
    setPrescriptionMedicines((current) => [
      ...current,
      {
        name: "",
        dosage: "",
        frequency: "",
        durationDays: "",
      },
    ]);
  };

  const removePrescriptionMedicine = (index: number) => {
    setPrescriptionMedicines((current) => {
      if (current.length === 1) {
        return [
          {
            name: "",
            dosage: "",
            frequency: "",
            durationDays: "",
          },
        ];
      }

      return current.filter((_, medicineIndex) => medicineIndex !== index);
    });
  };

  const handleSavePrescription = async () => {
    if (!prescriptionAppointment) return;

    const invalidMedicineIndex = prescriptionMedicines.findIndex(
      (medicine) =>
        !medicine.name.trim() ||
        !medicine.dosage.trim() ||
        !medicine.frequency.trim(),
    );

    if (invalidMedicineIndex !== -1) {
      setError(
        `Please complete medicine ${invalidMedicineIndex + 1}: name, dosage, and frequency are required.`,
      );
      return;
    }

    try {
      setPrescriptionLoading(true);
      setError("");
      setSuccessMessage("");

      const medicines = prescriptionMedicines.map((medicine) => ({
        name: medicine.name.trim(),
        dosage: medicine.dosage.trim(),
        frequency: medicine.frequency.trim(),
        ...(medicine.durationDays.trim()
          ? { durationDays: Number(medicine.durationDays) }
          : {}),
      }));

      const response = await api.post(
        `/appointments/${prescriptionAppointment._id}/prescription`,
        {
          medicines,
          advice: prescriptionAdvice.trim(),
          ...(prescriptionFollowUpDate
            ? { followUpDate: prescriptionFollowUpDate }
            : {}),
        },
      );

      const updatedAppointment = response.data?.appointment;

      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment._id === prescriptionAppointment._id
            ? {
                ...appointment,
                ...(updatedAppointment || {}),
                prescription: updatedAppointment?.prescription || {
                  medicines,
                  advice: prescriptionAdvice.trim(),
                },
                followUpDate:
                  updatedAppointment?.followUpDate ||
                  prescriptionFollowUpDate ||
                  appointment.followUpDate,
                status: updatedAppointment?.status || "completed",
              }
            : appointment,
        ),
      );

      setSuccessMessage("Prescription saved successfully.");
      resetPrescriptionForm();

      // Reload from MongoDB so all appointment data remains authoritative.
      await loadAppointments();
    } catch (error: any) {
      console.error("Prescription save error:", error);
      console.error("HTTP status:", error?.response?.status);
      console.error("Server response:", error?.response?.data);

      const serverMessage = error?.response?.data?.message;

      if (error?.response?.status === 400) {
        setError(serverMessage || "Please provide valid prescription details.");
        return;
      }

      if (error?.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setError("Your session has expired. Please login again.");

        setTimeout(() => {
          window.location.href = "/login";
        }, 800);
        return;
      }

      if (error?.response?.status === 403) {
        setError(
          serverMessage ||
            "You do not have permission to add a prescription for this appointment.",
        );
        return;
      }

      if (error?.response?.status === 404) {
        setError(
          serverMessage || "Appointment or doctor profile was not found.",
        );
        return;
      }

      setError(
        serverMessage || "Unable to save prescription. Please try again.",
      );
    } finally {
      setPrescriptionLoading(false);
    }
  };

  /* ============================================================
     DATE HELPERS
  ============================================================ */

  const today = new Date();

  const isToday = (date?: string) => {
    if (!date) return false;

    const appointmentDate = new Date(date);

    return (
      appointmentDate.getFullYear() === today.getFullYear() &&
      appointmentDate.getMonth() === today.getMonth() &&
      appointmentDate.getDate() === today.getDate()
    );
  };

  /* ============================================================
     STATISTICS
  ============================================================ */

  const stats = useMemo(() => {
    const todayAppointments = appointments.filter((a) => isToday(a.date));

    /*
      Backend actual statuses:
      scheduled
      completed
      cancelled
      rescheduled
      no_show
    */

    const pending = appointments.filter((a) =>
      ["scheduled", "rescheduled"].includes(String(a.status).toLowerCase()),
    );

    const completed = appointments.filter(
      (a) => String(a.status).toLowerCase() === "completed",
    );

    const patientIds = new Set(
      appointments.map((a) => a.patient?._id).filter(Boolean),
    );

    return {
      today: todayAppointments.length,
      pending: pending.length,
      completed: completed.length,
      patients: patientIds.size,
    };
  }, [appointments]);

  /* ============================================================
     TODAY'S APPOINTMENTS
  ============================================================ */

  const todayAppointments = useMemo(() => {
    return appointments
      .filter((a) => isToday(a.date))
      .sort((a, b) => String(a.slot || "").localeCompare(String(b.slot || "")));
  }, [appointments]);

  /* ============================================================
     RECENT APPOINTMENTS
  ============================================================ */

  const recentAppointments = useMemo(() => {
    return [...appointments]
      .sort((a, b) => {
        const dateA = new Date(a.date || a.createdAt || 0).getTime();

        const dateB = new Date(b.date || b.createdAt || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 8);
  }, [appointments]);

  /* ============================================================
     STATUS STYLE
  ============================================================ */

  const getStatusStyle = (status?: string) => {
    const value = String(status || "").toLowerCase();

    if (value === "scheduled") {
      return {
        wrapper: "bg-amber-50 text-amber-700 border-amber-100",
        icon: Clock3,
        label: "Scheduled",
      };
    }

    if (value === "rescheduled") {
      return {
        wrapper: "bg-indigo-50 text-indigo-700 border-indigo-100",
        icon: RotateCcw,
        label: "Rescheduled",
      };
    }

    if (value === "completed") {
      return {
        wrapper: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: CheckCircle2,
        label: "Completed",
      };
    }

    if (value === "cancelled") {
      return {
        wrapper: "bg-red-50 text-red-600 border-red-100",
        icon: XCircle,
        label: "Cancelled",
      };
    }

    if (value === "no_show") {
      return {
        wrapper: "bg-slate-100 text-slate-600 border-slate-200",
        icon: UserX,
        label: "No Show",
      };
    }

    return {
      wrapper: "bg-slate-100 text-slate-600 border-slate-200",
      icon: AlertCircle,
      label: status || "Unknown",
    };
  };

  /* ============================================================
     MODE
  ============================================================ */

  const getModeIcon = (mode?: string) => {
    const value = String(mode || "").toLowerCase();

    if (value === "video" || value === "audio") {
      return Video;
    }

    if (value === "chat") {
      return MessageCircle;
    }

    return Building2;
  };

  /* ============================================================
     PATIENT NAME
  ============================================================ */

  const getPatientName = (appointment: Appointment) => {
    return appointment.patient?.name || "Patient";
  };

  /* ============================================================
     PRESCRIPTION STATUS
  ============================================================ */

  const hasPrescription = (appointment: Appointment) => {
    return Boolean(appointment.prescription?.medicines?.length);
  };

  /* ============================================================
     FORMAT DATE
  ============================================================ */

  const formatDate = (date?: string) => {
    if (!date) return "—";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return date;
    }

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ============================================================
     FORMAT MODE
  ============================================================ */

  const formatMode = (mode?: string) => {
    return String(mode || "in person")
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  /* ============================================================
     APPOINTMENT ACTIONS
  ============================================================ */

  const AppointmentActions: React.FC<{
    appointment: Appointment;
    compact?: boolean;
  }> = ({ appointment, compact = false }) => {
    const status = String(appointment.status || "").toLowerCase();

    const isScheduled = status === "scheduled";

    const isRescheduled = status === "rescheduled";

    const isCompleted = status === "completed";

    const isCancelled = status === "cancelled";

    const isNoShow = status === "no_show";

    if (isCancelled || isNoShow) {
      return (
        <span
          className="
            inline-flex
            items-center
            gap-1.5
            rounded-xl
            bg-slate-50
            px-3
            py-2
            text-[10px]
            font-semibold
            text-slate-400
          "
        >
          <CheckCircle2 size={12} />
          No further action
        </span>
      );
    }

    if (isCompleted) {
      return (
        <div
          className={`flex flex-wrap items-center gap-2 ${
            compact ? "justify-end" : ""
          }`}
        >
          <button
            type="button"
            disabled={prescriptionLoading}
            onClick={() => openPrescriptionModal(appointment)}
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-xl
              bg-gradient-to-r
              from-blue-600
              to-cyan-500
              px-3
              py-2
              text-[10px]
              font-bold
              text-white
              shadow-sm
              shadow-blue-500/20
              transition
              hover:from-blue-700
              hover:to-cyan-600
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <Pill size={12} />
            {hasPrescription(appointment)
              ? "Edit Prescription"
              : "Add Prescription"}
          </button>

          {hasPrescription(appointment) && (
            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-xl
                bg-emerald-50
                px-3
                py-2
                text-[10px]
                font-semibold
                text-emerald-700
              "
            >
              <CheckCircle2 size={12} />
              Prescription saved
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-wrap items-center gap-2 ${
          compact ? "justify-end" : ""
        }`}
      >
        {/* ==================================================
            COMPLETE
        ================================================== */}

        <button
          type="button"
          disabled={actionLoading !== null}
          onClick={() => updateAppointmentStatus(appointment._id, "completed")}
          className="
            inline-flex
            items-center
            gap-1.5
            rounded-xl
            bg-emerald-50
            px-3
            py-2
            text-[10px]
            font-bold
            text-emerald-700
            transition
            hover:bg-emerald-100
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {actionLoading === `${appointment._id}-completed` ? (
            <RefreshCw size={12} className="animate-spin" />
          ) : (
            <CheckCircle2 size={12} />
          )}
          Complete
        </button>

        {/* ==================================================
            CANCEL
        ================================================== */}

        <button
          type="button"
          disabled={actionLoading !== null}
          onClick={() => updateAppointmentStatus(appointment._id, "cancelled")}
          className="
            inline-flex
            items-center
            gap-1.5
            rounded-xl
            bg-red-50
            px-3
            py-2
            text-[10px]
            font-bold
            text-red-600
            transition
            hover:bg-red-100
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {actionLoading === `${appointment._id}-cancelled` ? (
            <RefreshCw size={12} className="animate-spin" />
          ) : (
            <XCircle size={12} />
          )}
          Cancel
        </button>

        {/* ==================================================
            NO SHOW
        ================================================== */}

        {(isScheduled || isRescheduled) && (
          <button
            type="button"
            disabled={actionLoading !== null}
            onClick={() => updateAppointmentStatus(appointment._id, "no_show")}
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-xl
              bg-slate-100
              px-3
              py-2
              text-[10px]
              font-bold
              text-slate-600
              transition
              hover:bg-slate-200
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {actionLoading === `${appointment._id}-no_show` ? (
              <RefreshCw size={12} className="animate-spin" />
            ) : (
              <UserX size={12} />
            )}
            No Show
          </button>
        )}

        {/* ==================================================
            RESCHEDULE
        ================================================== */}

        {isScheduled && (
          <button
            type="button"
            disabled={actionLoading !== null}
            onClick={() => {
              setError("");
              setSuccessMessage("");
              setRescheduleAppointment(appointment);

              setNewDate(
                appointment.date ? appointment.date.substring(0, 10) : "",
              );

              setNewSlot(appointment.slot || "");
            }}
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-xl
              bg-indigo-50
              px-3
              py-2
              text-[10px]
              font-bold
              text-indigo-700
              transition
              hover:bg-indigo-100
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {actionLoading === `${appointment._id}-rescheduled` ? (
              <RefreshCw size={12} className="animate-spin" />
            ) : (
              <RotateCcw size={12} />
            )}
            Reschedule
          </button>
        )}
      </div>
    );
  };

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <Layout>
      <div
        className="
          min-h-screen
          bg-gradient-to-br
          from-slate-50
          via-white
          to-blue-50/40
          px-4
          py-6
          md:px-8
        "
      >
        <div className="mx-auto max-w-7xl space-y-6">
          {/* ==================================================
              HEADER
          ================================================== */}

          <div
            className="
              relative
              overflow-hidden
              rounded-3xl
              bg-gradient-to-br
              from-blue-700
              via-blue-600
              to-cyan-500
              p-6
              text-white
              shadow-xl
              shadow-blue-200/40
              md:p-8
            "
          >
            <div
              className="
                absolute
                -right-24
                -top-24
                h-72
                w-72
                rounded-full
                bg-white/10
                blur-3xl
              "
            />

            <div
              className="
                absolute
                -bottom-28
                left-1/3
                h-64
                w-64
                rounded-full
                bg-cyan-300/20
                blur-3xl
              "
            />

            <div
              className="
                relative
                flex
                flex-col
                justify-between
                gap-6
                md:flex-row
                md:items-center
              "
            >
              <div className="flex items-center gap-4">
                <div
                  className="
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-white/20
                    bg-white/15
                    shadow-lg
                    backdrop-blur
                  "
                >
                  <Stethoscope size={30} />
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <span
                      className="
                        h-2
                        w-2
                        rounded-full
                        bg-emerald-300
                      "
                    />

                    <span
                      className="
                        text-xs
                        font-semibold
                        uppercase
                        tracking-wider
                        text-white/80
                      "
                    >
                      Doctor Portal
                    </span>
                  </div>

                  <h1 className="text-3xl font-bold">Doctor Dashboard</h1>

                  <p className="mt-1 text-sm text-white/80">
                    Manage appointments, patients, consultations and
                    prescriptions.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={loadAppointments}
                disabled={loading}
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-white/20
                  bg-white/10
                  px-4
                  py-3
                  text-sm
                  font-semibold
                  backdrop-blur
                  transition
                  hover:bg-white/20
                  disabled:opacity-50
                "
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* ==================================================
              SUCCESS
          ================================================== */}

          {successMessage && (
            <div
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-emerald-100
                bg-emerald-50
                p-4
                text-sm
                text-emerald-700
              "
            >
              <CheckCircle2 size={18} />

              <div className="flex-1">{successMessage}</div>
            </div>
          )}

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-red-100
                bg-red-50
                p-4
                text-sm
                text-red-700
              "
            >
              <AlertCircle size={18} />

              <div className="flex-1">{error}</div>

              <button
                type="button"
                onClick={loadAppointments}
                className="
                  rounded-lg
                  bg-white
                  px-3
                  py-2
                  text-xs
                  font-semibold
                  text-red-600
                  shadow-sm
                "
              >
                Retry
              </button>
            </div>
          )}

          {/* ==================================================
              STAT CARDS
          ================================================== */}

          <div
            className="
              grid
              grid-cols-1
              gap-4
              sm:grid-cols-2
              xl:grid-cols-4
            "
          >
            <StatCard
              title="Today's Appointments"
              value={stats.today}
              subtitle="Scheduled for today"
              icon={CalendarDays}
              gradient="from-blue-600 to-cyan-500"
            />

            <StatCard
              title="Total Patients"
              value={stats.patients}
              subtitle="Unique patients"
              icon={Users}
              gradient="from-indigo-600 to-blue-600"
            />

            <StatCard
              title="Pending Requests"
              value={stats.pending}
              subtitle="Scheduled / rescheduled"
              icon={Clock3}
              gradient="from-amber-500 to-orange-500"
            />

            <StatCard
              title="Completed"
              value={stats.completed}
              subtitle="Completed consultations"
              icon={CheckCircle2}
              gradient="from-emerald-500 to-teal-500"
            />
          </div>

          {/* ==================================================
              MAIN GRID
          ================================================== */}

          <div className="grid gap-6 xl:grid-cols-3">
            {/* ==================================================
                TODAY'S SCHEDULE
            ================================================== */}

            <div
              className="
                rounded-3xl
                border
                border-blue-100
                bg-white
                shadow-sm
                xl:col-span-2
              "
            >
              <div
                className="
                  flex
                  items-center
                  justify-between
                  border-b
                  border-slate-100
                  p-5
                "
              >
                <div>
                  <h2
                    className="
                      flex
                      items-center
                      gap-2
                      font-bold
                      text-slate-900
                    "
                  >
                    <CalendarDays size={19} className="text-blue-600" />
                    Today's Schedule
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Manage your appointments for today
                  </p>
                </div>

                <span
                  className="
                    rounded-full
                    bg-blue-50
                    px-3
                    py-1.5
                    text-xs
                    font-bold
                    text-blue-600
                  "
                >
                  {todayAppointments.length} appointments
                </span>
              </div>

              <div className="p-4">
                {loading ? (
                  <LoadingRows />
                ) : todayAppointments.length === 0 ? (
                  <EmptyState
                    icon={CalendarDays}
                    title="No appointments today"
                    description="Your schedule is clear for today."
                  />
                ) : (
                  <div className="space-y-3">
                    {todayAppointments.map((appointment) => {
                      const ModeIcon = getModeIcon(appointment.mode);

                      const status = getStatusStyle(appointment.status);

                      const StatusIcon = status.icon;

                      return (
                        <div
                          key={appointment._id}
                          className="
                              group
                              rounded-2xl
                              border
                              border-slate-100
                              bg-gradient-to-r
                              from-white
                              to-blue-50/40
                              p-4
                              transition
                              hover:border-blue-200
                              hover:shadow-md
                            "
                        >
                          <div
                            className="
                                flex
                                flex-col
                                gap-4
                              "
                          >
                            {/* TOP INFORMATION */}

                            <div
                              className="
                                  flex
                                  flex-col
                                  gap-4
                                  md:flex-row
                                  md:items-center
                                "
                            >
                              {/* TIME */}

                              <div
                                className="
                                    flex
                                    min-w-[100px]
                                    items-center
                                    gap-3
                                  "
                              >
                                <div
                                  className="
                                      flex
                                      h-11
                                      w-11
                                      items-center
                                      justify-center
                                      rounded-xl
                                      bg-blue-100
                                      text-blue-700
                                    "
                                >
                                  <Clock3 size={19} />
                                </div>

                                <div>
                                  <p
                                    className="
                                        text-sm
                                        font-bold
                                        text-slate-900
                                      "
                                  >
                                    {appointment.slot || "Time TBD"}
                                  </p>

                                  <p
                                    className="
                                        text-[10px]
                                        text-slate-400
                                      "
                                  >
                                    Today
                                  </p>
                                </div>
                              </div>

                              {/* PATIENT */}

                              <div
                                className="
                                    flex
                                    min-w-0
                                    flex-1
                                    items-center
                                    gap-3
                                  "
                              >
                                <div
                                  className="
                                      flex
                                      h-10
                                      w-10
                                      shrink-0
                                      items-center
                                      justify-center
                                      rounded-full
                                      bg-gradient-to-br
                                      from-blue-500
                                      to-cyan-500
                                      font-bold
                                      text-white
                                    "
                                >
                                  {getPatientName(appointment)
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <div className="min-w-0">
                                  <p
                                    className="
                                        truncate
                                        text-sm
                                        font-bold
                                        text-slate-800
                                      "
                                  >
                                    {getPatientName(appointment)}
                                  </p>

                                  <p
                                    className="
                                        truncate
                                        text-xs
                                        text-slate-400
                                      "
                                  >
                                    {appointment.reasonForVisit ||
                                      appointment.reason ||
                                      "General consultation"}
                                  </p>
                                </div>
                              </div>

                              {/* MODE */}

                              <div
                                className="
                                    flex
                                    items-center
                                    gap-2
                                    text-xs
                                    text-slate-500
                                  "
                              >
                                <ModeIcon size={15} className="text-blue-500" />

                                <span>{formatMode(appointment.mode)}</span>
                              </div>

                              {/* STATUS */}

                              <div
                                className={`
                                    flex
                                    items-center
                                    gap-1.5
                                    self-start
                                    rounded-full
                                    border
                                    px-3
                                    py-1.5
                                    text-[10px]
                                    font-bold
                                    md:self-auto
                                    ${status.wrapper}
                                  `}
                              >
                                <StatusIcon size={12} />

                                <span>{status.label}</span>
                              </div>
                            </div>

                            {/* PRESCRIPTION STATUS */}

                            <div
                              className={
                                hasPrescription(appointment)
                                  ? "flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3"
                                  : "flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                              }
                            >
                              <div
                                className={
                                  hasPrescription(appointment)
                                    ? "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"
                                    : "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm"
                                }
                              >
                                <Pill size={17} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p
                                  className={
                                    hasPrescription(appointment)
                                      ? "text-xs font-bold text-emerald-800"
                                      : "text-xs font-bold text-slate-700"
                                  }
                                >
                                  {hasPrescription(appointment)
                                    ? "Prescription available"
                                    : "Prescription not available yet"}
                                </p>

                                <p
                                  className={
                                    hasPrescription(appointment)
                                      ? "mt-0.5 text-[10px] text-emerald-700/70"
                                      : "mt-0.5 text-[10px] text-slate-400"
                                  }
                                >
                                  {hasPrescription(appointment)
                                    ? `${appointment.prescription?.medicines?.length || 0} medicine${(appointment.prescription?.medicines?.length || 0) === 1 ? "" : "s"} added.`
                                    : "The doctor can add it after the consultation."}
                                </p>
                              </div>
                            </div>

                            {/* ACTIONS */}

                            <div
                              className="
                                  border-t
                                  border-slate-100
                                  pt-3
                                "
                            >
                              <div
                                className="
                                    flex
                                    flex-col
                                    gap-2
                                    sm:flex-row
                                    sm:items-center
                                    sm:justify-between
                                  "
                              >
                                <p
                                  className="
                                      text-[10px]
                                      font-medium
                                      text-slate-400
                                    "
                                >
                                  Appointment actions
                                </p>

                                <AppointmentActions appointment={appointment} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ==================================================
                QUICK ACTIONS
            ================================================== */}

            <div
              className="
                rounded-3xl
                border
                border-blue-100
                bg-white
                shadow-sm
              "
            >
              <div
                className="
                  border-b
                  border-slate-100
                  p-5
                "
              >
                <h2 className="font-bold text-slate-900">Quick Actions</h2>

                <p className="mt-1 text-xs text-slate-400">
                  Common doctor workflows
                </p>
              </div>

              <div className="space-y-3 p-4">
                <QuickAction
                  icon={Users}
                  title="Patient Records"
                  description="View patient information"
                  color="blue"
                />

                <QuickAction
                  icon={FileText}
                  title="Medical Reports"
                  description="Review uploaded reports"
                  color="cyan"
                />

                <QuickAction
                  icon={Pill}
                  title="Prescriptions"
                  description="Manage patient prescriptions"
                  color="indigo"
                />

                <QuickAction
                  icon={CalendarDays}
                  title="Manage Schedule"
                  description="Review appointment schedule"
                  color="emerald"
                />

                <QuickAction
                  icon={MessageCircle}
                  title="Consultations"
                  description="Start patient consultation"
                  color="violet"
                />
              </div>
            </div>
          </div>

          {/* ==================================================
              RECENT APPOINTMENTS
          ================================================== */}

          <div
            className="
              rounded-3xl
              border
              border-blue-100
              bg-white
              shadow-sm
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
                border-b
                border-slate-100
                p-5
              "
            >
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Appointments
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Latest patient appointment activity
                </p>
              </div>

              <button
                type="button"
                onClick={loadAppointments}
                className="
                  flex
                  items-center
                  gap-1
                  text-xs
                  font-semibold
                  text-blue-600
                  hover:text-blue-700
                "
              >
                Refresh
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px]">
                <thead>
                  <tr
                    className="
                      border-b
                      border-slate-100
                      bg-slate-50/70
                    "
                  >
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Patient
                    </th>

                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Date
                    </th>

                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Time
                    </th>

                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Mode
                    </th>

                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Status
                    </th>

                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Prescription
                    </th>

                    <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center">
                        <div
                          className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            text-sm
                            text-slate-400
                          "
                        >
                          <RefreshCw size={16} className="animate-spin" />
                          Loading appointments...
                        </div>
                      </td>
                    </tr>
                  ) : recentAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-10">
                        <EmptyState
                          icon={CalendarDays}
                          title="No appointments found"
                          description="Appointments will appear here when patients book consultations."
                        />
                      </td>
                    </tr>
                  ) : (
                    recentAppointments.map((appointment) => {
                      const status = getStatusStyle(appointment.status);

                      const StatusIcon = status.icon;

                      const ModeIcon = getModeIcon(appointment.mode);

                      return (
                        <tr
                          key={appointment._id}
                          className="
                              border-b
                              border-slate-50
                              transition
                              hover:bg-blue-50/30
                            "
                        >
                          {/* PATIENT */}

                          <td className="px-5 py-4">
                            <div
                              className="
                                  flex
                                  items-center
                                  gap-3
                                "
                            >
                              <div
                                className="
                                    flex
                                    h-9
                                    w-9
                                    items-center
                                    justify-center
                                    rounded-full
                                    bg-blue-100
                                    text-xs
                                    font-bold
                                    text-blue-700
                                  "
                              >
                                {getPatientName(appointment)
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p
                                  className="
                                      text-sm
                                      font-semibold
                                      text-slate-800
                                    "
                                >
                                  {getPatientName(appointment)}
                                </p>

                                <p
                                  className="
                                      text-[10px]
                                      text-slate-400
                                    "
                                >
                                  {appointment.patient?.email || "Patient"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* DATE */}

                          <td
                            className="
                                px-5
                                py-4
                                text-xs
                                text-slate-600
                              "
                          >
                            {formatDate(appointment.date)}
                          </td>

                          {/* TIME */}

                          <td
                            className="
                                px-5
                                py-4
                                text-xs
                                font-semibold
                                text-slate-700
                              "
                          >
                            {appointment.slot || "—"}
                          </td>

                          {/* MODE */}

                          <td className="px-5 py-4">
                            <div
                              className="
                                  flex
                                  items-center
                                  gap-1.5
                                  text-xs
                                  text-slate-500
                                "
                            >
                              <ModeIcon size={14} className="text-blue-500" />

                              <span>{formatMode(appointment.mode)}</span>
                            </div>
                          </td>

                          {/* STATUS */}

                          <td className="px-5 py-4">
                            <span
                              className={`
                                  inline-flex
                                  items-center
                                  gap-1.5
                                  rounded-full
                                  border
                                  px-2.5
                                  py-1
                                  text-[10px]
                                  font-bold
                                  ${status.wrapper}
                                `}
                            >
                              <StatusIcon size={11} />

                              {status.label}
                            </span>
                          </td>

                          {/* PRESCRIPTION */}

                          <td className="px-5 py-4">
                            <div
                              className={
                                hasPrescription(appointment)
                                  ? "inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700"
                                  : "inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-1.5 text-[10px] font-semibold text-slate-400"
                              }
                            >
                              <Pill size={12} />
                              {hasPrescription(appointment)
                                ? "Available"
                                : "Not available yet"}
                            </div>
                          </td>

                          {/* ACTIONS */}

                          <td className="px-5 py-4">
                            <AppointmentActions
                              appointment={appointment}
                              compact
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ==================================================
              DOCTOR NOTE
          ================================================== */}

          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-blue-100
              bg-gradient-to-r
              from-blue-50
              to-cyan-50
              p-4
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-white
                text-blue-600
                shadow-sm
              "
            >
              <Stethoscope size={18} />
            </div>

            <div>
              <p
                className="
                  text-xs
                  font-bold
                  text-blue-900
                "
              >
                Doctor Workspace
              </p>

              <p
                className="
                  mt-1
                  text-[11px]
                  leading-5
                  text-blue-700/70
                "
              >
                Patient information and healthcare records should be handled
                only through authorized workflows. NexaCare AI is designed as a
                healthcare assistance platform and does not replace professional
                medical judgment.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================
            PRESCRIPTION MODAL
        ================================================== */}

        {prescriptionAppointment && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prescription-title"
          >
            <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
                      <Pill size={17} />
                    </div>

                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                      Prescription
                    </span>
                  </div>

                  <h2
                    id="prescription-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    {hasPrescription(prescriptionAppointment)
                      ? "Edit Prescription"
                      : "Add Prescription"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Add medicines, dosage instructions, advice and follow-up
                    details for the patient.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close prescription modal"
                  onClick={resetPrescriptionForm}
                  disabled={prescriptionLoading}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-50"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="max-h-[calc(90vh-110px)] overflow-y-auto p-6">
                {/* ==================================================
                    PATIENT + APPOINTMENT SUMMARY
                ================================================== */}
                <div className="mb-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                        <Users size={16} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        Patient Information
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 font-bold text-white shadow-md">
                        {getPatientName(prescriptionAppointment)
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-slate-900">
                          {getPatientName(prescriptionAppointment)}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {prescriptionAppointment.patient?.email ||
                            "Patient email unavailable"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm">
                        <CalendarDays size={16} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        Appointment Details
                      </span>
                    </div>

                    <p className="text-sm font-bold text-slate-900">
                      {formatDate(prescriptionAppointment.date)}
                      <span className="font-normal text-blue-600">
                        {" "}
                        • {prescriptionAppointment.slot || "Time TBD"}
                      </span>
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Reason:{" "}
                      {prescriptionAppointment.reasonForVisit ||
                        prescriptionAppointment.reason ||
                        "General consultation"}
                    </p>
                  </div>
                </div>

                {/* ==================================================
                    PRESCRIBED BY
                ================================================== */}
                <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Stethoscope size={16} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Prescribed By
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md">
                      <Stethoscope size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Dr. Aravind Kumar
                      </p>
                      <p className="text-xs text-slate-500">
                        Gastroenterologist
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Medicines
                      </h3>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        Add each medicine with its dosage and frequency.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addPrescriptionMedicine}
                      disabled={prescriptionLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-[10px] font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                    >
                      + Add medicine
                    </button>
                  </div>

                  <div className="space-y-3">
                    {prescriptionMedicines.map((medicine, index) => (
                      <div
                        key={`prescription-medicine-${index}`}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Medicine {index + 1}
                          </p>

                          <button
                            type="button"
                            onClick={() => removePrescriptionMedicine(index)}
                            disabled={prescriptionLoading}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            aria-label={`Remove medicine ${index + 1}`}
                          >
                            <XCircle size={15} />
                          </button>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold text-slate-600">
                              Medicine name *
                            </label>
                            <input
                              type="text"
                              value={medicine.name}
                              onChange={(event) =>
                                updatePrescriptionMedicine(
                                  index,
                                  "name",
                                  event.target.value,
                                )
                              }
                              placeholder="e.g. Paracetamol"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                              disabled={prescriptionLoading}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold text-slate-600">
                              Dosage *
                            </label>
                            <input
                              type="text"
                              value={medicine.dosage}
                              onChange={(event) =>
                                updatePrescriptionMedicine(
                                  index,
                                  "dosage",
                                  event.target.value,
                                )
                              }
                              placeholder="e.g. 500 mg"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                              disabled={prescriptionLoading}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold text-slate-600">
                              Frequency *
                            </label>
                            <input
                              type="text"
                              value={medicine.frequency}
                              onChange={(event) =>
                                updatePrescriptionMedicine(
                                  index,
                                  "frequency",
                                  event.target.value,
                                )
                              }
                              placeholder="e.g. Twice daily"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                              disabled={prescriptionLoading}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold text-slate-600">
                              Duration (days)
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={medicine.durationDays}
                              onChange={(event) =>
                                updatePrescriptionMedicine(
                                  index,
                                  "durationDays",
                                  event.target.value,
                                )
                              }
                              placeholder="e.g. 5"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                              disabled={prescriptionLoading}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label
                      htmlFor="prescription-advice"
                      className="mb-1.5 block text-[10px] font-bold text-slate-600"
                    >
                      Doctor advice
                    </label>
                    <textarea
                      id="prescription-advice"
                      rows={4}
                      value={prescriptionAdvice}
                      onChange={(event) =>
                        setPrescriptionAdvice(event.target.value)
                      }
                      placeholder="Add dosage instructions, precautions, diet advice, rest instructions, etc."
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      disabled={prescriptionLoading}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prescription-follow-up"
                      className="mb-1.5 block text-[10px] font-bold text-slate-600"
                    >
                      Follow-up date
                    </label>
                    <input
                      id="prescription-follow-up"
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={prescriptionFollowUpDate}
                      onChange={(event) =>
                        setPrescriptionFollowUpDate(event.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      disabled={prescriptionLoading}
                    />
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={resetPrescriptionForm}
                    disabled={prescriptionLoading}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSavePrescription}
                    disabled={
                      prescriptionLoading || !prescriptionMedicines.length
                    }
                    className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:from-blue-700 hover:to-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {prescriptionLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw size={15} className="animate-spin" />
                        Saving prescription...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Pill size={15} />
                        Save Prescription
                      </span>
                    )}
                  </button>
                </div>

                <p className="mt-4 text-center text-[10px] text-slate-400">
                  Saving a prescription marks the appointment as completed on
                  the backend.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            RESCHEDULE MODAL
        ================================================== */}

        {rescheduleAppointment && (
          <div
            className="
              fixed inset-0 z-50 flex items-center justify-center
              bg-slate-950/50 p-4 backdrop-blur-sm
            "
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-title"
          >
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
                      <RotateCcw size={17} />
                    </div>

                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                      Appointment
                    </span>
                  </div>

                  <h2
                    id="reschedule-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    Reschedule Appointment
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Select a new date and time for this patient.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close reschedule modal"
                  onClick={() => {
                    setRescheduleAppointment(null);
                    setNewDate("");
                    setNewSlot("");
                    setError("");
                  }}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="p-6">
                <div className="mb-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 font-bold text-white">
                      {getPatientName(rescheduleAppointment)
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {getPatientName(rescheduleAppointment)}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {rescheduleAppointment.patient?.email || "Patient"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-blue-100 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
                      Current appointment
                    </p>

                    <p className="mt-1 text-xs font-semibold text-blue-900">
                      {formatDate(rescheduleAppointment.date)}{" "}
                      <span className="font-normal text-blue-600">
                        • {rescheduleAppointment.slot || "Time TBD"}
                      </span>
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reschedule-date"
                    className="mb-2 block text-xs font-bold text-slate-700"
                  >
                    New Date
                  </label>

                  <input
                    id="reschedule-date"
                    type="date"
                    value={newDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(event) => setNewDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="reschedule-slot"
                    className="mb-2 block text-xs font-bold text-slate-700"
                  >
                    New Time
                  </label>

                  <select
                    id="reschedule-slot"
                    value={newSlot}
                    onChange={(event) => setNewSlot(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="">Select time</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="10:30">10:30 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="11:30">11:30 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="12:30">12:30 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="14:30">2:30 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="15:30">3:30 PM</option>
                    <option value="16:00">4:00 PM</option>
                    <option value="16:30">4:30 PM</option>
                    <option value="17:00">5:00 PM</option>
                  </select>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleAppointment(null);
                      setNewDate("");
                      setNewSlot("");
                      setError("");
                    }}
                    disabled={rescheduleLoading}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={rescheduleLoading || !newDate || !newSlot}
                    onClick={handleReschedule}
                    className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:from-blue-700 hover:to-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {rescheduleLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw size={15} className="animate-spin" />
                        Saving...
                      </span>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>

                <p className="mt-4 text-center text-[10px] text-slate-400">
                  The new date and time will be saved to this appointment.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

/* ============================================================
   STAT CARD
============================================================ */

interface StatCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
  gradient: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient,
}) => {
  return (
    <div
      className="
        group
        rounded-2xl
        border
        border-blue-100
        bg-white
        p-5
        shadow-sm
        transition
        hover:-translate-y-0.5
        hover:shadow-lg
      "
    >
      <div className="flex items-start justify-between">
        <div>
          <p
            className="
              text-xs
              font-semibold
              text-slate-400
            "
          >
            {title}
          </p>

          <p
            className="
              mt-2
              text-3xl
              font-bold
              text-slate-900
            "
          >
            {value}
          </p>

          <p
            className="
              mt-1
              text-[10px]
              text-slate-400
            "
          >
            {subtitle}
          </p>
        </div>

        <div
          className={`
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl
            bg-gradient-to-br
            ${gradient}
            text-white
            shadow-lg
          `}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   QUICK ACTION
============================================================ */

interface QuickActionProps {
  icon: React.ElementType;
  title: string;
  description: string;
  color: "blue" | "cyan" | "indigo" | "emerald" | "violet";
}

const QuickAction: React.FC<QuickActionProps> = ({
  icon: Icon,
  title,
  description,
  color,
}) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 group-hover:bg-blue-100",

    cyan: "bg-cyan-50 text-cyan-600 group-hover:bg-cyan-100",

    indigo: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100",

    emerald: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100",

    violet: "bg-violet-50 text-violet-600 group-hover:bg-violet-100",
  };

  return (
    <button
      type="button"
      className="
        group
        flex
        w-full
        items-center
        gap-3
        rounded-xl
        border
        border-slate-100
        p-3
        text-left
        transition
        hover:border-blue-100
        hover:bg-blue-50/30
      "
    >
      <div
        className={`
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-xl
          transition
          ${colors[color]}
        `}
      >
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="
            text-xs
            font-bold
            text-slate-700
          "
        >
          {title}
        </p>

        <p
          className="
            mt-0.5
            text-[10px]
            text-slate-400
          "
        >
          {description}
        </p>
      </div>

      <ArrowRight
        size={14}
        className="
          text-slate-300
          transition
          group-hover:translate-x-1
          group-hover:text-blue-500
        "
      />
    </button>
  );
};

/* ============================================================
   EMPTY STATE
============================================================ */

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
}) => {
  return (
    <div
      className="
        flex
        flex-col
        items-center
        justify-center
        py-8
        text-center
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          bg-blue-50
          text-blue-500
        "
      >
        <Icon size={21} />
      </div>

      <p
        className="
          mt-3
          text-sm
          font-bold
          text-slate-700
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1
          max-w-xs
          text-xs
          leading-5
          text-slate-400
        "
      >
        {description}
      </p>
    </div>
  );
};

/* ============================================================
   LOADING ROWS
============================================================ */

const LoadingRows: React.FC = () => {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="
            animate-pulse
            rounded-2xl
            border
            border-slate-100
            p-4
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                h-11
                w-11
                rounded-xl
                bg-slate-100
              "
            />

            <div className="flex-1 space-y-2">
              <div
                className="
                  h-3
                  w-32
                  rounded
                  bg-slate-100
                "
              />

              <div
                className="
                  h-2.5
                  w-48
                  rounded
                  bg-slate-100
                "
              />
            </div>

            <div
              className="
                h-7
                w-20
                rounded-full
                bg-slate-100
              "
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default DoctorDashboard;
