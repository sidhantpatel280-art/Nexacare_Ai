import React, { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  Pill,
  Plus,
  Trash2,
  Clock3,
  Package,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  Search,
  X,
  CheckCircle2,
  CalendarDays,
  Activity,
} from "lucide-react";

interface Medicine {
  _id: string;
  name: string;
  dosage?: string;
  frequency?: string;
  quantityRemaining?: number;
}

const Medicines: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  const [form, setForm] = useState({
    name: "",
    dosage: "",
    frequency: "",
    quantityRemaining: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/medicines");

      setMedicines(data.medicines || []);
    } catch (error) {
      console.error("Failed to load medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!form.name.trim()) {
      setMessage("Please enter a medicine name.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await api.post("/medicines", {
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency.trim(),
        quantityRemaining: Number(form.quantityRemaining),
      });

      setForm({
        name: "",
        dosage: "",
        frequency: "",
        quantityRemaining: 0,
      });

      setMessage("Medicine added successfully!");

      await load();

      setTimeout(() => {
        setMessage("");
      }, 2000);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Unable to add medicine.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    try {
      setDeleting(id);

      await api.delete(`/medicines/${id}`);

      await load();
    } catch (error) {
      console.error("Failed to delete medicine:", error);
    } finally {
      setDeleting(null);
    }
  };

  const filteredMedicines = useMemo(() => {
    return medicines.filter((medicine) =>
      medicine.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [medicines, search]);

  const lowStock = medicines.filter(
    (medicine) =>
      typeof medicine.quantityRemaining === "number" &&
      medicine.quantityRemaining <= 5,
  ).length;

  const totalQuantity = medicines.reduce(
    (total, medicine) => total + (medicine.quantityRemaining || 0),
    0,
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* =====================================================
              PREMIUM HEADER
          ===================================================== */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-7 text-white shadow-xl shadow-blue-500/20 md:p-9">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                  <Sparkles size={14} />
                  Smart Medication Management
                </div>

                <div className="flex items-start gap-4">
                  <div className="hidden rounded-2xl border border-white/20 bg-white/15 p-3 backdrop-blur sm:flex">
                    <Pill size={32} />
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                      Medicine Management
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
                      Keep your medicines, dosages, schedules and remaining
                      quantities organized in one secure place.
                    </p>
                  </div>
                </div>
              </div>

              <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:block">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/15 p-3">
                    <ShieldCheck size={22} />
                  </div>

                  <div>
                    <p className="text-sm font-bold">Health Companion</p>

                    <p className="mt-1 text-xs text-white/70">
                      Manage your medication safely
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              STAT CARDS
          ===================================================== */}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Pill size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {medicines.length}
                  </p>

                  <p className="text-xs text-slate-400">Medicines</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-cyan-50 p-3 text-cyan-600">
                  <Package size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {totalQuantity}
                  </p>

                  <p className="text-xs text-slate-400">Total Units</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <AlertTriangle size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">{lowStock}</p>

                  <p className="text-xs text-slate-400">Low Stock</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">Active</p>

                  <p className="text-xs text-slate-400">Medication Tracking</p>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              ADD MEDICINE
          ===================================================== */}

          <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm md:p-7">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <Plus size={20} />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Add New Medicine
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Add your medicine details for easier tracking.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 sm:flex">
                <Activity size={14} />
                Medication Tracker
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {/* Medicine Name */}

              <div className="lg:col-span-1">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Medicine Name
                </label>

                <div className="relative">
                  <Pill
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                  />

                  <input
                    placeholder="e.g. Paracetamol"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Dosage */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Dosage
                </label>

                <input
                  placeholder="e.g. 500mg"
                  value={form.dosage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      dosage: e.target.value,
                    })
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* Frequency */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Frequency
                </label>

                <div className="relative">
                  <Clock3
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                  />

                  <input
                    placeholder="e.g. Twice daily"
                    value={form.frequency}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        frequency: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Quantity */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Quantity
                </label>

                <div className="relative">
                  <Package
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                  />

                  <input
                    type="number"
                    min={0}
                    placeholder="Remaining"
                    value={form.quantityRemaining}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        quantityRemaining: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Add Button */}

              <div className="flex items-end">
                <button
                  onClick={add}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={18} />

                  {loading ? "Adding..." : "Add Medicine"}
                </button>
              </div>
            </div>

            {message && (
              <div
                className={`mt-5 flex items-center gap-2 rounded-2xl p-4 text-sm font-medium ${
                  message.includes("successfully")
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {message.includes("successfully") ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertTriangle size={18} />
                )}

                {message}
              </div>
            )}
          </section>

          {/* =====================================================
              MEDICINE LIST
          ===================================================== */}

          <section>
            <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  My Medicines
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Keep track of your current medication.
                </p>
              </div>

              {/* Search */}

              <div className="relative w-full md:w-72">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search medicines..."
                  className="w-full rounded-2xl border border-blue-100 bg-white py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            {filteredMedicines.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredMedicines.map((medicine) => {
                  const quantity = medicine.quantityRemaining ?? 0;

                  const isLow = quantity <= 5;

                  return (
                    <div
                      key={medicine._id}
                      className="group overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/40"
                    >
                      {/* Card Top */}

                      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                              <Pill size={25} />
                            </div>

                            <div>
                              <h3 className="font-bold text-slate-900">
                                {medicine.name}
                              </h3>

                              <p className="mt-1 text-sm font-medium text-blue-600">
                                {medicine.dosage || "Dosage not specified"}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => remove(medicine._id)}
                            disabled={deleting === medicine._id}
                            className="rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                            title="Delete medicine"
                          >
                            {deleting === medicine._id ? (
                              <span className="block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-red-500" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Card Body */}

                      <div className="p-5">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-slate-50 p-4">
                            <div className="flex items-center gap-2 text-slate-400">
                              <Clock3 size={15} />

                              <span className="text-xs">Frequency</span>
                            </div>

                            <p className="mt-2 text-sm font-bold text-slate-800">
                              {medicine.frequency || "Not specified"}
                            </p>
                          </div>

                          <div
                            className={`rounded-2xl p-4 ${
                              isLow ? "bg-red-50" : "bg-blue-50"
                            }`}
                          >
                            <div
                              className={`flex items-center gap-2 ${
                                isLow ? "text-red-500" : "text-blue-500"
                              }`}
                            >
                              {isLow ? (
                                <AlertTriangle size={15} />
                              ) : (
                                <Package size={15} />
                              )}

                              <span className="text-xs">Remaining</span>
                            </div>

                            <p
                              className={`mt-2 text-sm font-bold ${
                                isLow ? "text-red-700" : "text-blue-700"
                              }`}
                            >
                              {quantity} units
                            </p>
                          </div>
                        </div>

                        {/* Stock Indicator */}

                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-400">
                              Stock status
                            </span>

                            <span
                              className={`text-xs font-bold ${
                                isLow ? "text-red-600" : "text-emerald-600"
                              }`}
                            >
                              {isLow ? "Refill soon" : "Good supply"}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isLow
                                  ? "bg-red-500"
                                  : "bg-gradient-to-r from-blue-500 to-cyan-400"
                              }`}
                              style={{
                                width: `${Math.min(
                                  Math.max(quantity * 2, 8),
                                  100,
                                )}%`,
                              }}
                            />
                          </div>
                        </div>

                        {/* Footer */}

                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <CalendarDays size={14} />
                            Medication tracking active
                          </div>

                          <CheckCircle2
                            size={16}
                            className="text-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50/30 p-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Pill size={30} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  {search ? "No medicines found" : "No medicines added yet"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  {search
                    ? "Try searching with another medicine name."
                    : "Add your first medicine above to start tracking your medication."}
                </p>
              </div>
            )}
          </section>

          {/* =====================================================
              SAFETY CARD
          ===================================================== */}

          <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 md:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">Medication Safety</h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Always follow the dosage and schedule prescribed by your
                  healthcare professional. Do not change or stop medication
                  without medical guidance.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Medicines;
