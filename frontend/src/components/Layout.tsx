import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  MessageSquareHeart,
  Stethoscope,
  CalendarClock,
  Pill,
  Bell,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserRound,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

/* ============================================================
   PATIENT NAVIGATION
============================================================ */

const patientNavItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/reports",
    label: "Report Analyzer",
    icon: FileText,
  },
  {
    to: "/chat",
    label: "AI Assistant",
    icon: MessageSquareHeart,
  },
  {
    to: "/symptom-checker",
    label: "Symptom Checker",
    icon: Stethoscope,
  },
  {
    to: "/doctors",
    label: "Doctors",
    icon: CalendarClock,
  },
  {
    to: "/medicines",
    label: "Medicines",
    icon: Pill,
  },
  {
    to: "/notifications",
    label: "Notifications",
    icon: Bell,
  },
];

/* ============================================================
   DOCTOR NAVIGATION
============================================================ */

const doctorNavItems = [
  {
    to: "/doctor-dashboard",
    label: "Doctor Dashboard",
    icon: Stethoscope,
  },
  {
    to: "/patient-records",
    label: "Patient Records",
    icon: FileText,
  },
  {
    to: "/notifications",
    label: "Notifications",
    icon: Bell,
  },
];

/* ============================================================
   ADMIN NAVIGATION
============================================================ */

const adminNavItems = [
  {
    to: "/admin",
    label: "Admin Panel",
    icon: ShieldCheck,
  },
];

/* ============================================================
   ROLE HELPERS
============================================================ */

const formatRole = (role?: string) => {
  if (!role) return "User";

  return role.charAt(0).toUpperCase() + role.slice(1);
};

/* ============================================================
   LAYOUT
============================================================ */

const Layout: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = String(user?.role || "patient").toLowerCase();

  /*
   * IMPORTANT:
   * Show the complete name, not only the first word.
   *
   * This fixes the doctor profile showing only:
   * "Dr."
   *
   * instead of:
   * "Dr. Aravind Kumar"
   */
  const displayName = user?.name?.trim() || "User";

  const roleLabel = formatRole(role);

  const visibleNavItems =
    role === "doctor"
      ? doctorNavItems
      : role === "admin"
        ? adminNavItems
        : patientNavItems;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* =====================================================
          PREMIUM SIDEBAR
      ===================================================== */}

      <aside
        className="
          fixed left-0 top-0 z-40
          flex h-screen w-72 flex-col
          overflow-hidden
          border-r border-blue-100
          bg-white
          shadow-[8px_0_30px_rgba(37,99,235,0.06)]
        "
      >
        {/* =====================================================
            DECORATIVE BACKGROUND
        ===================================================== */}

        <div
          className="
            pointer-events-none absolute
            -right-24 -top-24
            h-72 w-72
            rounded-full
            bg-blue-100/60
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none absolute
            -bottom-24 -left-20
            h-64 w-64
            rounded-full
            bg-cyan-100/40
            blur-3xl
          "
        />

        {/* =====================================================
            LOGO
        ===================================================== */}

        <div className="relative px-6 pb-5 pt-7">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-11 w-11
                items-center justify-center
                rounded-2xl
                bg-gradient-to-br
                from-blue-600
                to-cyan-500
                text-white
                shadow-lg
                shadow-blue-500/25
              "
            >
              <Sparkles size={21} />
            </div>

            <div>
              <h1
                className="
                  bg-gradient-to-r
                  from-blue-700
                  via-blue-600
                  to-cyan-500
                  bg-clip-text
                  text-xl
                  font-extrabold
                  tracking-tight
                  text-transparent
                "
              >
                NexaCare AI
              </h1>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                  text-slate-400
                "
              >
                Smart Healthcare
              </p>
            </div>
          </div>
        </div>

        {/* =====================================================
            USER PROFILE
        ===================================================== */}

        <div
          className="
            relative
            mx-4 mb-5
            rounded-2xl
            border border-blue-100
            bg-gradient-to-r
            from-blue-50
            to-cyan-50
            p-3
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl
                bg-gradient-to-br
                from-blue-600
                to-cyan-500
                text-sm
                font-bold
                text-white
                shadow-md
                shadow-blue-500/20
              "
            >
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-sm
                  font-bold
                  text-slate-800
                "
                title={displayName}
              >
                {displayName}
              </p>

              <div className="mt-0.5 flex items-center gap-1">
                <span
                  className="
                    h-1.5 w-1.5
                    rounded-full
                    bg-emerald-500
                  "
                />

                <span
                  className="
                    text-[10px]
                    font-medium
                    capitalize
                    text-slate-500
                  "
                >
                  {roleLabel}
                </span>
              </div>
            </div>

            <UserRound size={16} className="ml-auto shrink-0 text-blue-400" />
          </div>
        </div>

        {/* =====================================================
            NAVIGATION TITLE
        ===================================================== */}

        <div className="relative px-6 pb-2">
          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.18em]
              text-slate-400
            "
          >
            {role === "doctor"
              ? "Doctor Portal"
              : role === "admin"
                ? "Administration"
                : "Main Menu"}
          </p>
        </div>

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <nav
          className="
            relative
            flex-1
            space-y-1.5
            overflow-y-auto
            px-4
          "
        >
          {visibleNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `
                  group
                  relative
                  flex
                  items-center
                  gap-3
                  rounded-2xl
                  px-3.5
                  py-3
                  text-sm
                  font-semibold
                  transition-all
                  duration-200

                  ${
                    isActive
                      ? `
                        bg-gradient-to-r
                        from-blue-600
                        to-cyan-500
                        text-white
                        shadow-lg
                        shadow-blue-500/20
                      `
                      : `
                        text-slate-600
                        hover:bg-blue-50
                        hover:text-blue-700
                      `
                  }
                `
              }
            >
              {({ isActive }) => (
                <>
                  {/* Active indicator */}
                  {isActive && (
                    <span
                      className="
                        absolute
                        -left-4
                        h-7
                        w-1
                        rounded-r-full
                        bg-cyan-400
                      "
                    />
                  )}

                  {/* Icon */}
                  <span
                    className={`
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-xl
                      transition

                      ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "bg-slate-50 text-slate-500 group-hover:bg-white group-hover:text-blue-600"
                      }
                    `}
                  >
                    <Icon size={19} />
                  </span>

                  {/* Label */}
                  <span className="flex-1">{label}</span>

                  {/* Arrow */}
                  <ChevronRight
                    size={15}
                    className={`
                      transition-all
                      duration-200

                      ${
                        isActive
                          ? "translate-x-0 opacity-100 text-white/80"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-hover:text-blue-400"
                      }
                    `}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* =====================================================
            BOTTOM SECTION
        ===================================================== */}

        <div
          className="
            relative
            border-t
            border-blue-50
            p-4
          "
        >
          {/* ==================================================
              SECURITY BADGE
          ================================================== */}

          <div
            className="
              mb-3
              rounded-2xl
              border
              border-blue-100
              bg-blue-50/70
              p-3
            "
          >
            <div className="flex items-center gap-2">
              <div
                className="
                  flex h-8 w-8
                  items-center justify-center
                  rounded-lg
                  bg-white
                  text-blue-600
                  shadow-sm
                "
              >
                <ShieldCheck size={16} />
              </div>

              <div>
                <p className="text-[11px] font-bold text-blue-800">
                  Secure & Private
                </p>

                <p className="text-[9px] text-blue-500">
                  Your health data is protected
                </p>
              </div>
            </div>
          </div>

          {/* ==================================================
              LOGOUT
          ================================================== */}

          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
            className="
              group
              flex
              w-full
              items-center
              gap-3
              rounded-2xl
              px-3.5
              py-3
              text-sm
              font-semibold
              text-slate-500
              transition-all
              duration-200
              hover:bg-red-50
              hover:text-red-600
            "
          >
            <span
              className="
                flex h-9 w-9
                items-center justify-center
                rounded-xl
                bg-slate-50
                text-slate-500
                transition
                group-hover:bg-red-100
                group-hover:text-red-600
              "
            >
              <LogOut size={18} />
            </span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className="
          ml-72
          min-h-screen
          bg-gradient-to-br
          from-slate-50
          via-white
          to-blue-50/30
        "
      >
        {children}
      </main>
    </div>
  );
};

export default Layout;
