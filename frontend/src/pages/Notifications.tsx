import React, { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  Bell,
  CheckCheck,
  CalendarDays,
  FileText,
  Pill,
  ShieldCheck,
  Clock3,
  AlertTriangle,
  Info,
  Sparkles,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";

interface Notification {
  _id: string;
  title: string;
  message?: string;
  type: string;
  read: boolean;
  createdAt: string;
}

const Notifications: React.FC = () => {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/notifications");

      setItems(data.notifications || []);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await load();
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    }
  };

  const unreadCount = items.filter((item) => !item.read).length;

  const filteredItems = useMemo(() => {
    if (!search.trim()) return items;

    const query = search.toLowerCase();

    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.message?.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query),
    );
  }, [items, search]);

  const getNotificationIcon = (type: string) => {
    const value = type.toLowerCase();

    if (value.includes("appointment")) {
      return <CalendarDays size={20} />;
    }

    if (value.includes("report")) {
      return <FileText size={20} />;
    }

    if (value.includes("medicine")) {
      return <Pill size={20} />;
    }

    if (value.includes("warning") || value.includes("alert")) {
      return <AlertTriangle size={20} />;
    }

    if (value.includes("success")) {
      return <CheckCircle2 size={20} />;
    }

    return <Info size={20} />;
  };

  const getNotificationStyle = (type: string, read: boolean) => {
    if (read) {
      return {
        icon: "bg-slate-100 text-slate-500",
        badge: "bg-slate-100 text-slate-500",
      };
    }

    const value = type.toLowerCase();

    if (value.includes("appointment")) {
      return {
        icon: "bg-blue-100 text-blue-600",
        badge: "bg-blue-50 text-blue-600",
      };
    }

    if (value.includes("report")) {
      return {
        icon: "bg-cyan-100 text-cyan-600",
        badge: "bg-cyan-50 text-cyan-600",
      };
    }

    if (value.includes("warning") || value.includes("alert")) {
      return {
        icon: "bg-amber-100 text-amber-600",
        badge: "bg-amber-50 text-amber-600",
      };
    }

    return {
      icon: "bg-blue-100 text-blue-600",
      badge: "bg-blue-50 text-blue-600",
    };
  };

  const formatDate = (date: string) => {
    const notificationDate = new Date(date);

    return notificationDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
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
                  NexaCare AI Alerts
                </div>

                <div className="flex items-start gap-4">
                  <div className="hidden rounded-2xl border border-white/20 bg-white/15 p-3 backdrop-blur sm:flex">
                    <Bell size={31} />
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                      Notifications
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
                      Stay updated with appointment reminders, health reports,
                      medicines and important healthcare alerts.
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
                    <p className="text-sm font-bold">Health Updates</p>

                    <p className="mt-1 text-xs text-white/70">
                      Your important alerts in one place
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================================
              STAT CARDS
          ===================================================== */}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Bell size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {items.length}
                  </p>

                  <p className="text-xs text-slate-400">Total Notifications</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-cyan-50 p-3 text-cyan-600">
                  <AlertTriangle size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {unreadCount}
                  </p>

                  <p className="text-xs text-slate-400">Unread Alerts</p>
                </div>
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:col-span-1">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <CheckCheck size={19} />
                </div>

                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {items.length - unreadCount}
                  </p>

                  <p className="text-xs text-slate-400">Already Read</p>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              TOOLBAR
          ===================================================== */}

          <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Your Updates
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Important information from your NexaCare account.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                {/* Search */}

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search notifications..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100 sm:w-64"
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

                {/* Mark All */}

                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <CheckCheck size={17} />
                    Mark all read
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* =====================================================
              NOTIFICATIONS LIST
          ===================================================== */}

          <section className="space-y-4">
            {loading ? (
              [1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-3xl bg-blue-100/60"
                />
              ))
            ) : filteredItems.length > 0 ? (
              filteredItems.map((notification) => {
                const styles = getNotificationStyle(
                  notification.type,
                  notification.read,
                );

                return (
                  <div
                    key={notification._id}
                    className={`group relative overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl ${
                      notification.read
                        ? "border-slate-100"
                        : "border-blue-100 shadow-blue-100/30"
                    }`}
                  >
                    {/* Unread Indicator */}

                    {!notification.read && (
                      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-blue-600 to-cyan-400" />
                    )}

                    <div className="flex gap-4 p-5 md:p-6">
                      {/* Icon */}

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${styles.icon}`}
                      >
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                          <div className="flex items-center gap-2">
                            <h3
                              className={`text-sm font-bold ${
                                notification.read
                                  ? "text-slate-700"
                                  : "text-slate-900"
                              }`}
                            >
                              {notification.title}
                            </h3>

                            {!notification.read && (
                              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-blue-700">
                                New
                              </span>
                            )}
                          </div>

                          <span className="flex shrink-0 items-center gap-1 text-[10px] text-slate-400">
                            <Clock3 size={12} />

                            {formatDate(notification.createdAt)}
                          </span>
                        </div>

                        {notification.message && (
                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {notification.message}
                          </p>
                        )}

                        <div className="mt-4 flex items-center justify-between">
                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${styles.badge}`}
                          >
                            {notification.type || "General"}
                          </span>

                          {notification.read ? (
                            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                              <CheckCircle2 size={13} />
                              Read
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-600">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                              Unread
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50/30 p-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Bell size={30} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  {search ? "No notifications found" : "You're all caught up!"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {search
                    ? "Try searching with another keyword."
                    : "New appointment reminders, report updates and healthcare alerts will appear here."}
                </p>

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </section>

          {/* =====================================================
              SECURITY FOOTER
          ===================================================== */}

          <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Your notifications are private
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  NexaCare AI keeps your healthcare updates organized so you can
                  quickly find important information when you need it.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Notifications;
