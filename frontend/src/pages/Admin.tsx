import React, { useEffect, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import { ShieldCheck, Users, Stethoscope, FileText, CalendarClock, MessageSquare } from "lucide-react";

const Admin: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);

  const load = async () => {
    const [a, d] = await Promise.all([api.get("/admin/analytics"), api.get("/admin/doctors")]);
    setAnalytics(a.data);
    setDoctors(d.data.doctors);
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (id: string) => {
    await api.patch(`/admin/doctors/${id}/verify`);
    load();
  };

  if (!analytics) return <Layout><div className="text-slate-500">Loading...</div></Layout>;

  const stats = [
    { label: "Patients", value: analytics.totalUsers, icon: Users },
    { label: "Doctors", value: analytics.totalDoctors, icon: Stethoscope },
    { label: "Reports Analyzed", value: analytics.totalReports, icon: FileText },
    { label: "Appointments", value: analytics.totalAppointments, icon: CalendarClock },
    { label: "AI Chat Messages", value: analytics.totalChats, icon: MessageSquare }
  ];

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
        <ShieldCheck className="text-brand-500" /> Admin Panel
      </h1>
      <p className="text-slate-500 mb-6">Platform-wide analytics and doctor verification.</p>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white dark:bg-slate-900 rounded-2xl shadow p-4 text-center">
            <Icon className="mx-auto text-brand-500 mb-2" size={20} />
            <div className="text-xl font-bold">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow p-6">
        <h2 className="font-semibold mb-4">Doctor Verification</h2>
        <div className="space-y-2">
          {doctors.map((d) => (
            <div key={d._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div>
                <div className="text-sm font-medium">{d.user?.name}</div>
                <div className="text-xs text-slate-500">{d.specialty} • {d.city}</div>
              </div>
              {d.isVerified ? (
                <span className="text-xs text-emerald-600 font-semibold">Verified</span>
              ) : (
                <button onClick={() => verify(d._id)} className="text-xs bg-brand-500 text-white px-3 py-1.5 rounded-lg font-semibold">
                  Verify
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Admin;
