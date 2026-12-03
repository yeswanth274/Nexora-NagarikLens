
import { Link, useNavigate } from "react-router-dom";
import {
  LogOut,
  ShieldCheck,
  PlusCircle,
  ArrowRight,
  LayoutDashboard,
  FileText,
  MapPin,
  Sparkles,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import MyComplaints from "../components/MyComplaints";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Dashboard Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link to="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-md shadow-emerald-900/10">
              <ShieldCheck size={26} />
            </span>

            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Nagarik<span className="text-emerald-700">Lens</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "Citizen"}
              </p>
              <p className="text-xs text-slate-500">Citizen Account</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-sm font-bold text-emerald-800">
              {(user?.name || "C").charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:px-12">
        {/* Welcome Section */}
        <section className="relative mb-9 overflow-hidden rounded-3xl bg-[#064e3b] px-6 py-9 text-white shadow-xl shadow-emerald-950/10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-100">
                <Sparkles size={15} />
                CITIZEN DASHBOARD
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Welcome back,
                <span className="block text-emerald-300">
                  {user?.name || "Citizen"}!
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                Your voice matters. Report civic issues, follow their
                progress and help make your community cleaner, safer
                and better.
              </p>
            </div>

            <Link
  to="/report"
  className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-emerald-400 px-6 py-4 text-sm font-bold text-emerald-950 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-300 hover:shadow-xl"
>
  <PlusCircle size={20} />
  <span>Report a New Issue</span>
  <ArrowRight size={17} />
</Link>
          </div>

          <div className="relative mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-emerald-100/80">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} />
              Transparent governance
            </span>

            <span className="flex items-center gap-2">
              <MapPin size={15} />
              Location-based reporting
            </span>

            <span className="flex items-center gap-2">
              <ClipboardList size={15} />
              Complaint tracking
            </span>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold tracking-[0.16em] text-emerald-700">
                YOUR WORKSPACE
              </span>
              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                Quick actions
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/report"
              className="group flex items-center justify-between rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                  <PlusCircle size={24} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Report an Issue
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Submit a new civic complaint
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-slate-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"
              />
            </Link>

            <a
              href="#my-complaints"
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-700 group-hover:text-white">
                  <FileText size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    My Complaints
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    View your submitted complaints
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-slate-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"
              />
            </a>
          </div>
        </section>

        {/* Existing Complaint Component */}
        <section id="my-complaints" className="mb-10 scroll-mt-28">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold tracking-[0.16em] text-emerald-700">
                COMPLAINT MANAGEMENT
              </span>
              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                Your reported issues
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Review your complaints and follow their progress.
              </p>
            </div>
          </div>

          <MyComplaints />
        </section>

        {/* Community Impact */}
        <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-800">
                <LayoutDashboard size={16} />
                COMMUNITY IMPACT
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Small actions create meaningful change.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Every complaint you report helps bring attention to
                local civic problems. Stay involved and help build
                better communities together.
              </p>
            </div>

            <Link
              to="/report"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Report an Issue
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-center sm:flex-row sm:text-left">
          <Link
            to="/"
            className="text-sm font-bold text-slate-700"
          >
            Nagarik<span className="text-emerald-700">Lens</span>
          </Link>

          <p className="text-xs text-slate-500">
            © 2026 NagarikLens · Building smarter communities.
          </p>
        </footer>
      </main>
    </div>
  );
}
