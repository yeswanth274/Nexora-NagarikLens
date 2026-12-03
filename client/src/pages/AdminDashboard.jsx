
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
  CheckCircle,
  AlertTriangle,
  Users,
  Building2,
  Search,
  LogOut,
  MapPin,
  CalendarDays,
  Map,
  LayoutDashboard,
  ArrowUpRight,
  Activity,
  Filter,
  X,
  ClipboardList,
} from "lucide-react";

const STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Rejected",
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

const DEPARTMENTS = [
  "Road Maintenance Department",
  "Sanitation Department",
  "Water Supply Department",
  "Electrical Department",
  "Drainage Department",
  "Municipal Corporation",
];

function StatCard({ title, value, icon: Icon, description, color }) {
  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-950/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value ?? 0}
          </h3>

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
  if (score >= 80) return "text-red-700 bg-red-50";
  if (score >= 60) return "text-orange-700 bg-orange-50";
  if (score >= 40) return "text-amber-700 bg-amber-50";
  return "text-blue-700 bg-blue-50";
}

function getPriorityLabel(score) {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);

  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [duplicateFilter, setDuplicateFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [departmentDrafts, setDepartmentDrafts] = useState({});

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (duplicateFilter) params.duplicate = duplicateFilter;

      const [statsResponse, complaintsResponse] = await Promise.all([
        API.get("/admin/dashboard/stats"),
        API.get("/admin/complaints", { params }),
      ]);

      setStats(statsResponse.data.stats);

      const complaintList =
        complaintsResponse.data.complaints || [];

      setComplaints(complaintList);

      const drafts = {};

      complaintList.forEach((complaint) => {
        drafts[complaint._id] =
          complaint.department || "Unassigned";
      });

      setDepartmentDrafts(drafts);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, duplicateFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");

      await API.patch(`/admin/complaints/${id}/status`, {
        status,
      });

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

  const handleDepartmentUpdate = async (id) => {
    const department = departmentDrafts[id];

    if (!department || !department.trim()) {
      setError("Please select a department before assigning.");
      return;
    }

    try {
      setUpdatingId(id);
      setError("");

      await API.patch(`/admin/complaints/${id}/department`, {
        department: department.trim(),
      });

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign department."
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
            Loading Admin Dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Fetching your latest governance data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">

      {/* Admin Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[76px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">

          <Link to="/admin" className="flex shrink-0 items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-md shadow-emerald-900/10">
              <ShieldCheck size={26} />
            </span>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Nagarik<span className="text-emerald-700">Lens</span>
              </h1>

              <p className="text-[11px] font-medium tracking-wide text-slate-400">
                ADMINISTRATION PORTAL
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "Administrator"}
              </p>

              <p className="text-xs font-medium text-emerald-700">
                Administrator
              </p>
            </div>

            <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800 sm:flex">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>

            <Link
              to="/admin/departments"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Building2 size={17} />
              <span className="hidden md:inline">
                Departments
              </span>
            </Link>

            <Link
              to="/admin/map"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <Map size={17} />
              <span className="hidden md:inline">
                Complaint Map
              </span>
            </Link>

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

      <main className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">

        {/* Welcome Banner */}
        <section className="relative mb-9 overflow-hidden rounded-3xl bg-[#064e3b] p-7 text-white shadow-xl shadow-emerald-950/10 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-100">
                <LayoutDashboard size={15} />
                ADMINISTRATION WORKSPACE
              </div>

              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back,
                <span className="block text-emerald-300">
                  {user?.name || "Administrator"}!
                </span>
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                Monitor civic complaints, review community reports
                and coordinate departments from one central workspace.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                <Activity size={26} />
              </div>

              <div>
                <p className="text-xs font-medium text-emerald-100/70">
                  Dashboard overview
                </p>

                <p className="mt-1 text-lg font-bold text-white">
                  Live platform data
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/15 pt-5 text-xs font-medium text-emerald-100/80">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} />
              Governance monitoring
            </span>

            <span className="flex items-center gap-2">
              <ClipboardList size={15} />
              Complaint management
            </span>

            <span className="flex items-center gap-2">
              <Building2 size={15} />
              Department coordination
            </span>
          </div>
        </section>

        {/* Page Heading */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-[0.17em] text-emerald-700">
              PLATFORM OVERVIEW
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Dashboard Analytics
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Current complaint and community activity overview.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Data from your platform
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />

            <div className="flex-1">{error}</div>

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
              Platform Statistics
            </h3>

            <span className="text-xs text-slate-400">
              Actual backend counts
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Complaints"
              value={stats?.totalComplaints}
              description="All recorded complaints"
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
              description="Marked as resolved"
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-700"
            />

            <StatCard
              title="Registered Citizens"
              value={stats?.totalCitizens}
              description="Citizen accounts"
              icon={Users}
              color="bg-indigo-50 text-indigo-700"
            />

            <StatCard
              title="Possible Duplicates"
              value={stats?.duplicateComplaints}
              description="Reports flagged for review"
              icon={AlertTriangle}
              color="bg-orange-50 text-orange-700"
            />

            <StatCard
              title="Unassigned Reports"
              value={stats?.unassignedComplaints}
              description="Awaiting department assignment"
              icon={Building2}
              color="bg-pink-50 text-pink-700"
            />

            <StatCard
              title="High Priority"
              value={stats?.highPriorityComplaints}
              description="Urgent attention required"
              icon={Activity}
              color="bg-red-50 text-red-700"
            />
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="mb-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Complaints by Category
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Distribution of recorded complaints by issue type.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ClipboardList size={21} />
            </div>
          </div>

          <div className="p-6">
            {stats?.categoryBreakdown?.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.categoryBreakdown.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-5 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
                  >
                    <p className="text-sm font-medium text-slate-500">
                      {item._id}
                    </p>

                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {item.count}
                    </p>

                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{
                          width: `${
                            stats.totalComplaints > 0
                              ? Math.min(
                                  100,
                                  (item.count / stats.totalComplaints) * 100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      {stats.totalComplaints > 0
                        ? `${((item.count / stats.totalComplaints) * 100).toFixed(1)}% of all complaints`
                        : "No complaints recorded"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <ClipboardList
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm text-slate-500">
                  No category data available.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Complaint Management */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <ClipboardList size={21} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Complaint Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Review reports, update statuses and assign departments.
                    </p>
                  </div>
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

                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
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

                <select
                  value={duplicateFilter}
                  onChange={(e) => setDuplicateFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">All Reports</option>
                  <option value="true">Possible Duplicates</option>
                  <option value="false">Non-Duplicates</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
            <p className="text-sm font-semibold text-slate-700">
              {complaints.length} complaint(s) found
            </p>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-900 disabled:opacity-50"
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
                No complaints found
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your filters or refresh the dashboard.
              </p>

              {(statusFilter || categoryFilter || duplicateFilter) && (
                <button
                  onClick={() => {
                    setStatusFilter("");
                    setCategoryFilter("");
                    setDuplicateFilter("");
                  }}
                  className="mt-5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Complaint Details</th>
                    <th className="px-5 py-4">Reported By</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Duplicate Check</th>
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
                          <div className="flex min-w-[260px] gap-3">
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

                            <span className={`text-xs font-semibold ${getPriorityStyle(score).split(" ").filter((className) => className.startsWith("text-")).join(" ")}`}>
                              {getPriorityLabel(score)}
                            </span>

                            <span className="text-xs text-slate-400">
                              {complaint.severity || "Not specified"}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-5">
                          <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${getStatusStyle(complaint.status)}`}>
                            {complaint.status}
                          </span>

                          <select
                            value={complaint.status}
                            disabled={updatingId === complaint._id}
                            onChange={(e) =>
                              handleStatusUpdate(
                                complaint._id,
                                e.target.value
                              )
                            }
                            className="mt-3 block w-36 rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-emerald-500 disabled:opacity-50"
                          >
                            {STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          {updatingId === complaint._id && (
                            <p className="mt-2 text-xs text-emerald-700">
                              Updating...
                            </p>
                          )}
                        </td>

                        {/* Department */}
                        <td className="px-5 py-5">
                          <div className="w-60 space-y-2">
                            {complaint.department &&
                            complaint.department !== "Unassigned" ? (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3">
                                  <div className="flex min-w-0 items-center gap-2">
                                    <Building2 size={17} className="shrink-0 text-emerald-700" />
                                    <span className="truncate text-xs font-bold text-emerald-800">
                                      {complaint.department}
                                    </span>
                                  </div>
                                  <CheckCircle size={19} className="shrink-0 text-emerald-600" aria-label="Department assigned" />
                                </div>
                                <p className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-slate-500">
                                  <CheckCircle2 size={13} className="text-emerald-600" />
                                  Department assigned
                                </p>
                              </div>
                            ) : (
                              <>
                                <label
                                  htmlFor={`department-${complaint._id}`}
                                  className="block text-xs font-semibold text-slate-600"
                                >
                                  Assign Department
                                </label>
                                <select
                                  id={`department-${complaint._id}`}
                                  value={departmentDrafts[complaint._id] || ""}
                                  disabled={updatingId === complaint._id}
                                  onChange={(e) =>
                                    setDepartmentDrafts((previous) => ({
                                      ...previous,
                                      [complaint._id]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                                >
                                  <option value="">Select a department</option>
                                  {DEPARTMENTS.map((department) => (
                                    <option key={department} value={department}>
                                      {department}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleDepartmentUpdate(complaint._id)}
                                  disabled={updatingId === complaint._id || !departmentDrafts[complaint._id]}
                                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {updatingId === complaint._id ? (
                                    <>
                                      <RefreshCw size={14} className="animate-spin" />
                                      Assigning...
                                    </>
                                  ) : (
                                    <>
                                      <Building2 size={14} />
                                      Assign Department
                                    </>
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </td>

                        {/* Duplicate */}
                        <td className="px-5 py-5">
                          {complaint.duplicateInfo
                            ?.isPossibleDuplicate ? (
                            <div>
                              <span className="inline-flex rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700 ring-1 ring-orange-100">
                                Possible Duplicate
                              </span>

                              <p className="mt-2 text-xs text-slate-500">
                                {complaint.duplicateInfo.matchCount} match(es)
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                              No Match
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs font-medium text-slate-500">
              Showing {complaints.length} complaint(s)
            </p>

            <p className="text-xs text-slate-400">
              Use the filters above to refine your results.
            </p>
          </div>
        </section>

        {/* Bottom Navigation */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/admin/map"
            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Map size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Complaint Map
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Explore reported issue locations
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={20}
              className="text-slate-300 transition-colors group-hover:text-emerald-700"
            />
          </Link>

          <Link
            to="/admin/departments"
            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Building2 size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Department Management
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Manage department accounts
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={20}
              className="text-slate-300 transition-colors group-hover:text-emerald-700"
            />
          </Link>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm font-bold text-slate-700">
            Nagarik<span className="text-emerald-700">Lens</span>
            <span className="ml-2 font-normal text-slate-400">
              Administration Portal
            </span>
          </p>

          <p className="text-xs text-slate-400">
            © 2026 Team Nexora · SolveX Hackathon
          </p>
        </footer>
      </main>
    </div>
  );
}
