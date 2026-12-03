
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

import {
  ShieldCheck,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Users,
  Building2,
  Search,
  LogOut,
  MapPin,
  Calendar,
  Map,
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

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {value ?? 0}
          </h2>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}

function getStatusStyle(status) {
  const styles = {
    Submitted: "bg-blue-100 text-blue-700",
    "Under Review": "bg-yellow-100 text-yellow-700",
    "In Progress": "bg-purple-100 text-purple-700",
    Resolved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-slate-100 text-slate-700";
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();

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

      if (statusFilter) {
        params.status = statusFilter;
      }

      if (categoryFilter) {
        params.category = categoryFilter;
      }

      if (duplicateFilter) {
        params.duplicate = duplicateFilter;
      }

      const [statsResponse, complaintsResponse] =
        await Promise.all([
          API.get("/admin/dashboard/stats"),
          API.get("/admin/complaints", { params }),
        ]);

      setStats(statsResponse.data.stats);

      setComplaints(
        complaintsResponse.data.complaints || []
      );

      const drafts = {};

      (complaintsResponse.data.complaints || []).forEach(
        (complaint) => {
          drafts[complaint._id] =
            complaint.department || "Unassigned";
        }
      );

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
          "Unable to update complaint status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDepartmentUpdate = async (id) => {
    const department = departmentDrafts[id];

    if (!department || !department.trim()) {
      setError("Please enter a department name.");
      return;
    }

    try {
      setUpdatingId(id);
      setError("");

      await API.patch(
        `/admin/complaints/${id}/department`,
        { department: department.trim() }
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign department"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (loading && !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-blue-600"
            size={35}
          />

          <p className="mt-3 text-slate-600">
            Loading NagarikLens Admin Dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <ShieldCheck size={26} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                NagarikLens
              </h1>

              <p className="text-xs text-slate-500">
                Administration Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name}
              </p>

              <p className="text-xs text-blue-600">
                Administrator
              </p>
            </div>

            {/* MANAGE DEPARTMENTS BUTTON */}
            <Link
              to="/admin/departments"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              title="Manage department accounts"
            >
              <Building2 size={17} />
              <span className="hidden sm:inline">
                Manage Departments
              </span>
            </Link>

            {/* VIEW COMPLAINT MAP BUTTON */}
            <Link
              to="/admin/map"
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
              title="View complaint locations on map"
            >
              <Map size={17} />
              <span className="hidden sm:inline">Complaint Map</span>
            </Link>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              title="Refresh dashboard"
            >
              <RefreshCw
                size={19}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">

        {/* PAGE TITLE */}
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">
            ADMINISTRATION
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Dashboard Overview
          </h2>

          <p className="mt-2 text-slate-500">
            Monitor civic complaints and manage city issues.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={20} />
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            title="Total Complaints"
            value={stats?.totalComplaints}
            icon={FileText}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Pending Complaints"
            value={stats?.pendingComplaints}
            icon={Clock}
            color="bg-yellow-100 text-yellow-600"
          />

          <StatCard
            title="In Progress"
            value={stats?.inProgressComplaints}
            icon={RefreshCw}
            color="bg-purple-100 text-purple-600"
          />

          <StatCard
            title="Resolved"
            value={stats?.resolvedComplaints}
            icon={CheckCircle}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            title="Registered Citizens"
            value={stats?.totalCitizens}
            icon={Users}
            color="bg-indigo-100 text-indigo-600"
          />

          <StatCard
            title="Possible Duplicates"
            value={stats?.duplicateComplaints}
            icon={AlertTriangle}
            color="bg-orange-100 text-orange-600"
          />

          <StatCard
            title="Unassigned Reports"
            value={stats?.unassignedComplaints}
            icon={Building2}
            color="bg-pink-100 text-pink-600"
          />

          <StatCard
            title="High Priority"
            value={stats?.highPriorityComplaints}
            icon={AlertTriangle}
            color="bg-red-100 text-red-600"
          />

        </section>

        {/* CATEGORY BREAKDOWN */}
        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-slate-900">
            Complaints by Category
          </h3>

          {stats?.categoryBreakdown?.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.categoryBreakdown.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl bg-slate-50 p-4"
                >
                  <p className="text-sm text-slate-500">
                    {item._id}
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {item.count}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No category data available.
            </p>
          )}
        </section>

        {/* COMPLAINT MANAGEMENT */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Complaint Management
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Review reports, update statuses and assign departments.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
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
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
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
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All Reports</option>
                  <option value="true">Possible Duplicates</option>
                  <option value="false">Non-Duplicates</option>
                </select>
              </div>
            </div>
          </div>

          {/* COMPLAINT LIST */}
          {complaints.length === 0 ? (
            <div className="p-12 text-center">
              <Search
                size={40}
                className="mx-auto text-slate-300"
              />

              <h4 className="mt-4 font-semibold text-slate-700">
                No complaints found
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your filters or refresh the dashboard.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Complaint</th>
                    <th className="px-5 py-4">Citizen</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Duplicate</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {complaints.map((complaint) => (
                    <tr
                      key={complaint._id}
                      className="align-top hover:bg-slate-50"
                    >

                      {/* COMPLAINT */}
                      <td className="px-5 py-5">
                        <div className="flex gap-3">

                          {complaint.imageUrl && (
                            <img
                              src={complaint.imageUrl}
                              alt={complaint.title}
                              className="h-16 w-16 rounded-lg object-cover"
                            />
                          )}

                          <div className="max-w-xs">
                            <p className="font-semibold text-slate-900">
                              {complaint.title}
                            </p>

                            <p className="mt-1 text-xs text-blue-600">
                              {complaint.complaintId}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                              {complaint.category}
                            </p>

                            <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin size={13} />
                              {complaint.location?.address || "No address"}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <Calendar size={13} />
                              {new Date(
                                complaint.createdAt
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CITIZEN */}
                      <td className="px-5 py-5">
                        <p className="text-sm font-medium text-slate-800">
                          {complaint.reportedBy?.name || "Unknown"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {complaint.reportedBy?.email || ""}
                        </p>
                      </td>

                      {/* PRIORITY */}
                      <td className="px-5 py-5">
                        <p className="text-lg font-bold text-slate-900">
                          {complaint.priorityScore ?? 0}/100
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {complaint.severity}
                        </p>
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-5">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            complaint.status
                          )}`}
                        >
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
                          className="mt-3 block w-36 rounded-lg border border-slate-200 p-2 text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* DEPARTMENT */}
                      <td className="px-5 py-5">
                        <select
                          value={
                            DEPARTMENTS.includes(
                              departmentDrafts[complaint._id]
                            )
                              ? departmentDrafts[complaint._id]
                              : "__custom__"
                          }
                          disabled={updatingId === complaint._id}
                          onChange={(e) =>
                            setDepartmentDrafts((previous) => ({
                              ...previous,
                              [complaint._id]:
                                e.target.value === "__custom__"
                                  ? ""
                                  : e.target.value,
                            }))
                          }
                          className="mb-2 w-48 rounded-lg border border-slate-200 p-2 text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                        >
                          <option value="__custom__">
                            Custom / Unassigned
                          </option>

                          {DEPARTMENTS.map((department) => (
                            <option
                              key={department}
                              value={department}
                            >
                              {department}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          value={
                            departmentDrafts[complaint._id] || ""
                          }
                          onChange={(e) =>
                            setDepartmentDrafts((previous) => ({
                              ...previous,
                              [complaint._id]: e.target.value,
                            }))
                          }
                          placeholder="Department name"
                          maxLength={100}
                          className="mb-2 w-48 rounded-lg border border-slate-200 p-2 text-xs outline-none focus:border-blue-500"
                        />

                        <button
                          onClick={() =>
                            handleDepartmentUpdate(complaint._id)
                          }
                          disabled={updatingId === complaint._id}
                          className="block rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {updatingId === complaint._id
                            ? "Saving..."
                            : "Assign Department"}
                        </button>
                      </td>

                      {/* DUPLICATE */}
                      <td className="px-5 py-5">
                        {complaint.duplicateInfo
                          ?.isPossibleDuplicate ? (
                          <div>
                            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                              Possible Duplicate
                            </span>

                            <p className="mt-2 text-xs text-slate-500">
                              {complaint.duplicateInfo.matchCount} match(es)
                            </p>
                          </div>
                        ) : (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            No Match
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER */}
          <div className="border-t border-slate-200 px-6 py-4">
            <p className="text-sm text-slate-500">
              Showing {complaints.length} complaint(s)
            </p>
          </div>

        </section>
      </main>
    </div>
  );
}
