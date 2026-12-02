
import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  ShieldCheck,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  MapPin,
  Calendar,
  LogOut,
  Search,
  Building2,
  Eye,
} from "lucide-react";

const DEPARTMENT_STATUSES = [
  "Under Review",
  "In Progress",
  "Resolved",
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

function getPriorityStyle(score) {
  if (score >= 80) return "bg-red-100 text-red-700";
  if (score >= 60) return "bg-orange-100 text-orange-700";
  if (score >= 40) return "bg-yellow-100 text-yellow-700";
  return "bg-green-100 text-green-700";
}

export default function DepartmentDashboard() {
  const { user, logout } = useAuth();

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
    window.location.href = "/login";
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
            Loading Department Dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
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
                Department Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name}
              </p>
              <p className="text-xs text-blue-600">
                {user?.department || "Department Staff"}
              </p>
            </div>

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
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">
            DEPARTMENT WORKSPACE
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Department Dashboard
          </h2>
          <p className="mt-2 text-slate-500">
            Review and manage civic complaints assigned to your department.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
            <Building2 size={17} />
            {user?.department || "Department"}
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={20} />
            {error}
          </div>
        )}

        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
            title="High Priority"
            value={stats?.highPriorityComplaints}
            icon={AlertTriangle}
            color="bg-orange-100 text-orange-600"
          />
          <StatCard
            title="Critical Complaints"
            value={stats?.criticalComplaints}
            icon={AlertTriangle}
            color="bg-red-100 text-red-600"
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Assigned Complaints
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View reports and update their progress.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">All Categories</option>
                  <option value="Pothole">Pothole</option>
                  <option value="Garbage">Garbage</option>
                  <option value="Water Leakage">Water Leakage</option>
                  <option value="Streetlight">Streetlight</option>
                  <option value="Drainage">Drainage</option>
                  <option value="Road Damage">Road Damage</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {complaints.length === 0 ? (
            <div className="p-12 text-center">
              <Search
                size={40}
                className="mx-auto text-slate-300"
              />
              <h4 className="mt-4 font-semibold text-slate-700">
                No assigned complaints found
              </h4>
              <p className="mt-2 text-sm text-slate-500">
                Try changing the filters or refresh the dashboard.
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
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {complaints.map((complaint) => (
                    <tr
                      key={complaint._id}
                      className="align-top hover:bg-slate-50"
                    >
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
                              {complaint.createdAt
                                ? new Date(
                                    complaint.createdAt
                                  ).toLocaleDateString()
                                : "Date unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm font-medium text-slate-800">
                          {complaint.reportedBy?.name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {complaint.reportedBy?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-lg font-bold text-slate-900">
                          {complaint.priorityScore ?? 0}/100
                        </p>
                        <span
                          className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(
                            complaint.priorityScore ?? 0
                          )}`}
                        >
                          {complaint.severity || "Unrated"}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            complaint.status
                          )}`}
                        >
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
                              className="mt-3 block w-40 rounded-lg border border-slate-200 p-2 text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                            >
                              {DEPARTMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          )}
                      </td>

                      <td className="px-5 py-5">
                        <button
                          onClick={() => setSelectedComplaint(complaint)}
                          className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                        {updatingId === complaint._id && (
                          <p className="mt-2 text-xs text-slate-500">
                            Updating...
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-200 px-6 py-4">
            <p className="text-sm text-slate-500">
              Showing {complaints.length} complaint(s)
            </p>
          </div>
        </section>
      </main>

      {selectedComplaint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-blue-600">
                  Complaint Details
                </p>
                <h3 className="mt-2 text-xl font-bold text-slate-900">
                  {selectedComplaint.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedComplaint.complaintId}
                </p>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            {selectedComplaint.imageUrl && (
              <img
                src={selectedComplaint.imageUrl}
                alt={selectedComplaint.title}
                className="mt-5 max-h-64 w-full rounded-xl object-cover"
              />
            )}

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <p className="font-semibold text-slate-700">Description</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-600">
                  {selectedComplaint.description || "No description provided."}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Category</p>
                <p className="mt-1 text-slate-600">
                  {selectedComplaint.category}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Location</p>
                <p className="mt-1 text-slate-600">
                  {selectedComplaint.location?.address || "No address available"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Reported By</p>
                <p className="mt-1 text-slate-600">
                  {selectedComplaint.reportedBy?.name || "Unknown"}
                  {selectedComplaint.reportedBy?.email
                    ? ` (${selectedComplaint.reportedBy.email})`
                    : ""}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Priority Score</p>
                <p className="mt-1 text-slate-600">
                  {selectedComplaint.priorityScore ?? 0}/100 —{" "}
                  {selectedComplaint.severity || "Unrated"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Current Status</p>
                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    selectedComplaint.status
                  )}`}
                >
                  {selectedComplaint.status}
                </span>
              </div>
            </div>

            {selectedComplaint.status !== "Resolved" &&
              selectedComplaint.status !== "Rejected" && (
                <div className="mt-6 border-t border-slate-200 pt-5">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Update Complaint Status
                  </label>
                  <select
                    value={
                      DEPARTMENT_STATUSES.includes(selectedComplaint.status)
                        ? selectedComplaint.status
                        : "Under Review"
                    }
                    disabled={updatingId === selectedComplaint._id}
                    onChange={(e) =>
                      handleStatusUpdate(
                        selectedComplaint._id,
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                  >
                    {DEPARTMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
