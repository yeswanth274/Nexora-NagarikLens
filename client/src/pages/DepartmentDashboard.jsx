
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

import {
  ShieldCheck,
  FileText,
  Clock3,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  CalendarDays,
  LogOut,
  Search,
  Building2,
  Eye,
  X,
  Activity,
  ClipboardList,
  ArrowUpRight,
  Filter,
  UserRound,
  Mail,
  Gauge,
  BriefcaseBusiness,
  LocateFixed,
} from "lucide-react";

const DEPARTMENT_STATUSES = [
  "Under Review",
  "In Progress",
  "Resolved",
];

const CATEGORIES = [
  "Pothole",
  "Garbage",
  "Water Leakage",
  "Streetlight",
  "Drainage",
  "Road Damage",
  "Other",
];

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-950/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value ?? 0}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 transition-transform duration-300 group-hover:scale-110 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </article>
  );
}

function getStatusStyle(status) {
  const styles = {
    Submitted: "bg-blue-50 text-blue-700 ring-blue-100",
    "Under Review": "bg-amber-50 text-amber-700 ring-amber-100",
    "In Progress": "bg-purple-50 text-purple-700 ring-purple-100",
    Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    Rejected: "bg-red-50 text-red-700 ring-red-100",
  };

  return styles[status] || "bg-slate-100 text-slate-700 ring-slate-200";
}

function getPriorityStyle(score) {
  if (score >= 80) return "bg-red-50 text-red-700";
  if (score >= 60) return "bg-orange-50 text-orange-700";
  if (score >= 40) return "bg-amber-50 text-amber-700";
  return "bg-blue-50 text-blue-700";
}

function getPriorityLabel(score) {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

export default function DepartmentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const [statsResponse, complaintsResponse] = await Promise.all([
        API.get("/department/dashboard/stats"),
        API.get("/department/complaints", { params }),
      ]);

      setStats(statsResponse.data.stats);
      setComplaints(complaintsResponse.data.complaints || []);
    } catch (err) {
      console.error("Department dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load department dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStatusUpdate = async (complaintId, status) => {
    try {
      setUpdatingId(complaintId);
      setError("");

      await API.patch(
        `/department/complaints/${complaintId}/status`,
        { status }
      );

      if (selectedComplaint?._id === complaintId) {
        setSelectedComplaint((previous) =>
          previous ? { ...previous, status } : null
        );
      }

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update complaint status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading && !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <RefreshCw size={30} className="animate-spin" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-800">
            Loading Department Dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Fetching your department's latest complaints...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[76px] max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">

          <Link to="/department" className="flex shrink-0 items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-md shadow-emerald-900/10">
              <ShieldCheck size={26} />
            </span>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Nagarik<span className="text-emerald-700">Lens</span>
              </h1>

              <p className="text-[11px] font-medium tracking-wide text-slate-400">
                DEPARTMENT PORTAL
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "Department Staff"}
              </p>

              <p className="max-w-52 truncate text-xs font-medium text-emerald-700">
                {user?.department || "Department"}
              </p>
            </div>

            <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800 sm:flex">
              {(user?.name || "D").charAt(0).toUpperCase()}
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              title="Refresh dashboard"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">

        {/* Welcome Banner */}
        <section className="relative mb-9 overflow-hidden rounded-3xl bg-[#064e3b] p-7 text-white shadow-xl shadow-emerald-950/10 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-100">
                <BriefcaseBusiness size={15} />
                DEPARTMENT WORKSPACE
              </div>

              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back,
                <span className="block text-emerald-300">
                  {user?.name || "Department Staff"}!
                </span>
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                Review assigned civic complaints, coordinate
                issue resolution and keep your community informed
                through transparent progress updates.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                <Building2 size={26} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-100/70">
                  Assigned department
                </p>

                <p className="mt-1 max-w-64 truncate text-lg font-bold text-white">
                  {user?.department || "Department"}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/15 pt-5 text-xs font-medium text-emerald-100/80">
            <span className="flex items-center gap-2">
              <ClipboardList size={15} />
              Assigned complaints
            </span>

            <span className="flex items-center gap-2">
              <Activity size={15} />
              Resolution tracking
            </span>

            <span className="flex items-center gap-2">
              <ShieldCheck size={15} />
              Department accountability
            </span>
          </div>
        </section>

        {/* Heading */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-[0.17em] text-emerald-700">
              DEPARTMENT OVERVIEW
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Your Assigned Work
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Monitor complaint activity and manage resolution progress.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live platform data
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />

            <span className="flex-1">{error}</span>

            <button
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="rounded-lg p-1 hover:bg-red-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">
              Department Statistics
            </h3>

            <span className="text-xs text-slate-400">
              Actual backend counts
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Total Complaints"
              value={stats?.totalComplaints}
              description="All assigned complaints"
              icon={FileText}
              color="bg-blue-50 text-blue-700"
            />

            <StatCard
              title="Pending Complaints"
              value={stats?.pendingComplaints}
              description="Awaiting further action"
              icon={Clock3}
              color="bg-amber-50 text-amber-700"
            />

            <StatCard
              title="In Progress"
              value={stats?.inProgressComplaints}
              description="Currently being addressed"
              icon={RefreshCw}
              color="bg-purple-50 text-purple-700"
            />

            <StatCard
              title="Resolved"
              value={stats?.resolvedComplaints}
              description="Successfully resolved"
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-700"
            />

            <StatCard
              title="High Priority"
              value={stats?.highPriorityComplaints}
              description="Require priority attention"
              icon={Gauge}
              color="bg-orange-50 text-orange-700"
            />

            <StatCard
              title="Critical Complaints"
              value={stats?.criticalComplaints}
              description="Highest priority reports"
              icon={AlertTriangle}
              color="bg-red-50 text-red-700"
            />
          </div>
        </section>

        {/* Complaints */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ClipboardList size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Assigned Complaints
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Review reports and update their progress.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Filter size={15} />
                  Filters
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">All Statuses</option>

                  <option value="Submitted">Submitted</option>

                  <option value="Under Review">
                    Under Review
                  </option>

                  <option value="In Progress">In Progress</option>

                  <option value="Resolved">Resolved</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">All Categories</option>

                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
            <p className="text-sm font-semibold text-slate-700">
              {complaints.length} assigned complaint(s)
            </p>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Refresh results
            </button>
          </div>

          {/* Empty State */}
          {complaints.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Search size={30} />
              </div>

              <h4 className="mt-5 font-bold text-slate-800">
                No assigned complaints found
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Try changing the filters or refresh the dashboard.
              </p>

              {(statusFilter || categoryFilter) && (
                <button
                  onClick={() => {
                    setStatusFilter("");
                    setCategoryFilter("");
                  }}
                  className="mt-5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Complaint</th>
                    <th className="px-5 py-4">Citizen</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {complaints.map((complaint) => {
                    const score = complaint.priorityScore ?? 0;

                    return (
                      <tr
                        key={complaint._id}
                        className="align-top transition-colors hover:bg-emerald-50/30"
                      >
                        {/* Complaint */}
                        <td className="px-5 py-5">
                          <div className="flex min-w-[270px] gap-3">
                            {complaint.imageUrl ? (
                              <img
                                src={complaint.imageUrl}
                                alt={complaint.title}
                                className="h-16 w-16 shrink-0 rounded-xl border border-slate-100 object-cover"
                              />
                            ) : (
                              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                <FileText size={24} />
                              </div>
                            )}

                            <div className="max-w-xs">
                              <p className="font-bold text-slate-900">
                                {complaint.title}
                              </p>

                              <p className="mt-1 text-xs font-semibold text-emerald-700">
                                {complaint.complaintId}
                              </p>

                              <p className="mt-2 text-xs text-slate-500">
                                {complaint.category}
                              </p>

                              <p className="mt-2 flex items-start gap-1 text-xs leading-5 text-slate-500">
                                <MapPin
                                  size={13}
                                  className="mt-0.5 shrink-0"
                                />
                                {complaint.location?.address || "No address"}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                <CalendarDays size={13} />
                                {complaint.createdAt
                                  ? new Date(
                                      complaint.createdAt
                                    ).toLocaleDateString()
                                  : "Date unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Citizen */}
                        <td className="px-5 py-5">
                          <p className="text-sm font-semibold text-slate-800">
                            {complaint.reportedBy?.name || "Unknown"}
                          </p>

                          <p className="mt-1 max-w-[180px] break-all text-xs text-slate-500">
                            {complaint.reportedBy?.email || ""}
                          </p>
                        </td>

                        {/* Priority */}
                        <td className="px-5 py-5">
                          <div className="inline-flex flex-col items-start gap-2">
                            <span className={`rounded-lg px-3 py-1.5 text-sm font-extrabold ${getPriorityStyle(score)}`}>
                              {score}/100
                            </span>

                            <span className={`text-xs font-semibold ${getPriorityStyle(score).split(" ").filter((name) => name.startsWith("text-")).join(" ")}`}>
                              {getPriorityLabel(score)}
                            </span>

                            <span className="text-xs text-slate-400">
                              {complaint.severity || "Unrated"}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-5">
                          <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${getStatusStyle(complaint.status)}`}>
                            {complaint.status}
                          </span>

                          {complaint.status !== "Resolved" &&
                            complaint.status !== "Rejected" && (
                              <select
                                value={
                                  DEPARTMENT_STATUSES.includes(
                                    complaint.status
                                  )
                                    ? complaint.status
                                    : "Under Review"
                                }
                                disabled={updatingId === complaint._id}
                                onChange={(e) =>
                                  handleStatusUpdate(
                                    complaint._id,
                                    e.target.value
                                  )
                                }
                                className="mt-3 block w-40 rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-emerald-500 disabled:opacity-50"
                              >
                                {DEPARTMENT_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            )}

                          {updatingId === complaint._id && (
                            <p className="mt-2 text-xs text-emerald-700">
                              Updating...
                            </p>
                          )}
                        </td>

                        {/* Details */}
                        <td className="px-5 py-5">
                          <button
                            onClick={() =>
                              setSelectedComplaint(complaint)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs font-medium text-slate-500">
              Showing {complaints.length} complaint(s)
            </p>

            <p className="text-xs text-slate-400">
              Department-specific complaint records
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm font-bold text-slate-700">
            Nagarik<span className="text-emerald-700">Lens</span>
            <span className="ml-2 font-normal text-slate-400">
              Department Portal
            </span>
          </p>

          <p className="text-xs text-slate-400">
            © 2026 Team Nexora · SolveX Hackathon
          </p>
        </footer>
      </main>

      {/* Complaint Details Modal */}
      {selectedComplaint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-100 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-6 sm:p-8">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800">
                  <ClipboardList size={14} />
                  COMPLAINT DETAILS
                </span>

                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  {selectedComplaint.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-emerald-700">
                  {selectedComplaint.complaintId}
                </p>
              </div>

              <button
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close complaint details"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition-colors hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {selectedComplaint.imageUrl && (
                <img
                  src={selectedComplaint.imageUrl}
                  alt={selectedComplaint.title}
                  className="max-h-72 w-full rounded-2xl border border-slate-100 object-cover"
                />
              )}

              <div>
                <h4 className="mb-2 text-sm font-bold text-slate-800">
                  Description
                </h4>

                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {selectedComplaint.description ||
                    "No description provided."}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <ClipboardList size={15} />
                    Category
                  </div>

                  <p className="mt-2 font-bold text-slate-800">
                    {selectedComplaint.category}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <CalendarDays size={15} />
                    Reported Date
                  </div>

                  <p className="mt-2 font-bold text-slate-800">
                    {selectedComplaint.createdAt
                      ? new Date(
                          selectedComplaint.createdAt
                        ).toLocaleDateString()
                      : "Date unavailable"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <LocateFixed size={15} />
                  Issue Location
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {selectedComplaint.location?.address ||
                    "No address available"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <UserRound size={15} />
                  Reported By
                </div>

                <p className="font-bold text-slate-800">
                  {selectedComplaint.reportedBy?.name || "Unknown"}
                </p>

                {selectedComplaint.reportedBy?.email && (
                  <p className="mt-1 flex items-center gap-2 break-all text-xs text-slate-500">
                    <Mail size={13} />
                    {selectedComplaint.reportedBy.email}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Priority Score
                  </p>

                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    {selectedComplaint.priorityScore ?? 0}/100
                  </p>

                  <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${getPriorityStyle(selectedComplaint.priorityScore ?? 0)}`}>
                    {getPriorityLabel(selectedComplaint.priorityScore ?? 0)}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Severity
                  </p>

                  <p className="mt-2 text-lg font-bold text-slate-900">
                    {selectedComplaint.severity || "Unrated"}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h4 className="text-sm font-bold text-slate-800">
                    Current Status
                  </h4>

                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${getStatusStyle(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                </div>

                {selectedComplaint.status !== "Resolved" &&
                  selectedComplaint.status !== "Rejected" && (
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Update Complaint Status
                      </label>

                      <select
                        value={
                          DEPARTMENT_STATUSES.includes(
                            selectedComplaint.status
                          )
                            ? selectedComplaint.status
                            : "Under Review"
                        }
                        disabled={
                          updatingId === selectedComplaint._id
                        }
                        onChange={(e) =>
                          handleStatusUpdate(
                            selectedComplaint._id,
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm outline-none focus:border-emerald-500 disabled:opacity-50"
                      >
                        {DEPARTMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingId === selectedComplaint._id && (
                        <p className="mt-2 text-xs font-medium text-emerald-700">
                          Updating complaint...
                        </p>
                      )}
                    </div>
                  )}
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 sm:px-8">
              <button
                onClick={() => setSelectedComplaint(null)}
                className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
