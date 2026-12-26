import React, { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import type { Doctor } from "../types";

import {
  Star,
  MapPin,
  Languages,
  IndianRupee,
  Search,
  CalendarDays,
  Clock3,
  Video,
  Building2,
  ShieldCheck,
  X,
  CheckCircle2,
  Stethoscope,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
} from "lucide-react";

const Doctors: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialty, setSpecialty] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [searchText, setSearchText] = useState("");

  const [booking, setBooking] = useState<Doctor | null>(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");

  const [mode, setMode] = useState<"video" | "in_person">("video");

  const [reasonForVisit, setReasonForVisit] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const search = async () => {
    try {
      setSearchLoading(true);

      const { data } = await api.get("/doctors", {
        params: {
          specialty,
          name,
          city,
          q: searchText,
        },
      });

      setDoctors(data.doctors || []);
    } catch (error) {
      console.error("Doctor search failed:", error);
      setDoctors([]);
    } finally {
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  const openBooking = (doctor: Doctor) => {
    setBooking(doctor);
    setDate("");
    setSlot("");
    setReasonForVisit("");
    setMode("video");
    setMessage("");
  };

  const closeBooking = () => {
    setBooking(null);
    setDate("");
    setSlot("");
    setReasonForVisit("");
    setMessage("");
  };

  const book = async () => {
    if (!booking || !date || !slot) {
      setMessage("Please select a date and time slot.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await api.post("/appointments", {
        doctorId: booking._id,
        date,
        slot,
        mode,
        reasonForVisit,
      });

      setMessage("Appointment booked successfully!");

      setTimeout(() => {
        closeBooking();
      }, 1800);
    } catch (error: any) {
      setMessage(
        error.response?.data?.message || "Unable to book appointment.",
      );
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  const availableSlots = useMemo(() => {
    const defaultSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
      "16:30",
      "17:00",
    ];

    if (!booking || !date) return defaultSlots;

    const selectedDay = new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        weekday: "short",
      },
    );

    const doctorAvailability = (booking as any).availability?.find(
      (item: any) => item.day === selectedDay,
    );

    return doctorAvailability?.slots?.length
      ? doctorAvailability.slots
      : defaultSlots;
  }, [booking, date]);

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-7xl">
          {/* ================= HERO ================= */}

          <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-8 text-white shadow-xl shadow-blue-500/20 md:p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

            <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10 max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
                <Sparkles size={16} />
                Trusted Healthcare Network
              </div>

              <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
                Find the right doctor
                <span className="block text-cyan-100">
                  for your healthcare needs.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/85 md:text-base">
                Connect with verified healthcare professionals, compare
                specialists, and book consultations securely from NexaCare AI.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-sm">
                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
                  <ShieldCheck size={16} />
                  Verified Doctors
                </div>

                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
                  <Video size={16} />
                  Video Consultation
                </div>

                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
                  <CalendarDays size={16} />
                  Easy Booking
                </div>
              </div>
            </div>
          </div>

          {/* ================= SEARCH ================= */}

          <div className="mb-8 rounded-3xl border border-blue-100 bg-white p-4 shadow-lg shadow-blue-100/30 md:p-5">
            <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                />

                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      search();
                    }
                  }}
                  placeholder="Search doctor or specialty..."
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="relative">
                <Stethoscope
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                />

                <input
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Specialty"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                />

                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <button
                onClick={search}
                disabled={searchLoading}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
              >
                <Search size={18} />

                {searchLoading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>

          {/* ================= HEADER ================= */}

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Recommended Doctors
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {doctors.length} healthcare professionals available
              </p>
            </div>

            <button className="flex items-center gap-2 self-start rounded-xl border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50">
              <SlidersHorizontal size={16} />
              Filters
              <ChevronDown size={15} />
            </button>
          </div>

          {/* ================= DOCTORS ================= */}

          {searchLoading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-3xl bg-blue-100/60"
                />
              ))}
            </div>
          ) : doctors.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {doctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="group overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-100/50"
                >
                  {/* Doctor Header */}

                  <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
                    <div className="absolute right-4 top-4 h-20 w-20 rounded-full bg-blue-200/20 blur-2xl" />

                    <div className="relative flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-bold text-white shadow-lg shadow-blue-500/20">
                          {doctor.user?.name
                            ?.split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("") || "DR"}
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            {doctor.user?.name || "Doctors"}
                          </h3>

                          <p className="mt-1 text-sm font-medium text-blue-600">
                            {doctor.specialty}
                          </p>

                          {doctor.isVerified && (
                            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              <ShieldCheck size={13} />
                              Verified
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-xs font-bold text-amber-600 shadow-sm">
                        <Star size={13} fill="currentColor" />

                        {doctor.rating || "New"}
                      </div>
                    </div>
                  </div>

                  {/* Details */}

                  <div className="p-6">
                    <div className="space-y-3 text-sm text-slate-600">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Building2 size={16} />
                        </div>

                        <span>{doctor.hospital || "NexaCare Hospital"}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <MapPin size={16} />
                        </div>

                        <span>{doctor.city || "Chennai"}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-50 p-2 text-cyan-600">
                          <Languages size={16} />
                        </div>

                        <span>{doctor.languages?.join(", ") || "English"}</span>
                      </div>
                    </div>

                    {/* Stats */}

                    <div className="my-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-blue-50/60 p-3">
                        <p className="text-xs text-slate-500">Experience</p>

                        <p className="mt-1 font-bold text-slate-900">
                          {doctor.experienceYears || 0}+ years
                        </p>
                      </div>

                      <div className="rounded-2xl bg-cyan-50/60 p-3">
                        <p className="text-xs text-slate-500">Consultation</p>

                        <p className="mt-1 flex items-center font-bold text-slate-900">
                          <IndianRupee size={15} />

                          {doctor.feeINR || 0}
                        </p>
                      </div>
                    </div>

                    {/* Rating */}

                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm">
                        <Star
                          size={16}
                          fill="currentColor"
                          className="text-amber-400"
                        />

                        <span className="font-semibold text-slate-800">
                          {doctor.rating || 0}
                        </span>

                        <span className="text-slate-400">
                          ({doctor.ratingCount || 0} reviews)
                        </span>
                      </div>

                      <span className="text-xs font-medium text-emerald-600">
                        Available for booking
                      </span>
                    </div>

                    {/* Button */}

                    <button
                      onClick={() => openBooking(doctor)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                    >
                      <CalendarDays size={18} />
                      Book Appointment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50/30 p-14 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Stethoscope size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                No doctors found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Try another specialty, doctor name, or city to discover
                available healthcare professionals.
              </p>
            </div>
          )}

          {/* ================= BOOKING MODAL ================= */}

          {booking && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
              <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
                {/* Modal Header */}

                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-blue-100 bg-white/95 p-6 backdrop-blur">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      Secure Appointment
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      Book with {booking.user?.name}
                    </h3>
                  </div>

                  <button
                    onClick={closeBooking}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-6">
                  {/* Doctor Profile */}

                  <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 p-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 font-bold text-white shadow-lg">
                      {booking.user?.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("") || "DR"}
                    </div>

                    <div>
                      <p className="font-bold text-slate-900">
                        {booking.user?.name}
                      </p>

                      <p className="text-sm text-blue-600">
                        {booking.specialty}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {booking.hospital}, {booking.city}
                      </p>
                    </div>

                    <ShieldCheck size={20} className="ml-auto text-blue-600" />
                  </div>

                  {/* Date */}

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select Date
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500"
                    />

                    <input
                      type="date"
                      min={today}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setSlot("");
                      }}
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  {/* Time Slots */}

                  <div className="mt-6">
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Select Time
                    </label>

                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {availableSlots.map((time: string) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSlot(time)}
                          className={`flex items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                            slot === time
                              ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-500/20"
                              : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                          }`}
                        >
                          <Clock3 size={14} />

                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Consultation Mode */}

                  <div className="mt-6">
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Consultation Type
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setMode("video")}
                        className={`rounded-2xl border p-4 text-left transition ${
                          mode === "video"
                            ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                            : "border-slate-200 bg-white hover:border-blue-200"
                        }`}
                      >
                        <Video
                          size={21}
                          className={
                            mode === "video"
                              ? "text-blue-600"
                              : "text-slate-500"
                          }
                        />

                        <p className="mt-2 font-semibold text-slate-900">
                          Video Consultation
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Consult from anywhere
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMode("in_person")}
                        className={`rounded-2xl border p-4 text-left transition ${
                          mode === "in_person"
                            ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                            : "border-slate-200 bg-white hover:border-blue-200"
                        }`}
                      >
                        <Building2
                          size={21}
                          className={
                            mode === "in_person"
                              ? "text-blue-600"
                              : "text-slate-500"
                          }
                        />

                        <p className="mt-2 font-semibold text-slate-900">
                          In-Person Visit
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Visit the hospital
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Reason */}

                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Reason for Visit
                    </label>

                    <textarea
                      value={reasonForVisit}
                      onChange={(e) => setReasonForVisit(e.target.value)}
                      placeholder="Briefly describe your symptoms or reason for consultation..."
                      rows={4}
                      className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  {/* Success / Error */}

                  {message && (
                    <div
                      className={`mt-5 flex items-center gap-2 rounded-2xl p-4 text-sm font-medium ${
                        message.includes("successfully")
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {message.includes("successfully") && (
                        <CheckCircle2 size={18} />
                      )}

                      {message}
                    </div>
                  )}

                  {/* Confirm */}

                  <button
                    onClick={book}
                    disabled={loading || !date || !slot}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    <CheckCircle2 size={18} />

                    {loading
                      ? "Confirming Appointment..."
                      : "Confirm Appointment"}
                  </button>

                  <p className="mt-4 text-center text-xs text-slate-400">
                    Your appointment details are securely stored in NexaCare AI.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Doctors;
