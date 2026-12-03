
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserPlus,
  AlertTriangle,
  RefreshCw,
  Users,
  Mail,
  Power,
  KeyRound,
  X,
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const DEPARTMENTS = [
  "Road Maintenance Department",
  "Sanitation Department",
  "Water Supply Department",
  "Electrical Department",
  "Drainage Department",
  "Municipal Corporation",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  department: "",
};

export default function DepartmentManagement() {
  const { user } = useAuth();

  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState("");
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  // Password reset modal state
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const fetchDepartmentUsers = useCallback(async () => {
    try {
      setStaffLoading(true);
      setStaffError("");

      const response = await API.get("/admin/departments/users");
      setStaff(response.data.users || []);
    } catch (err) {
      setStaffError(
        err.response?.data?.message ||
          "Unable to load department staff."
      );
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartmentUsers();
  }, [fetchDepartmentUsers]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess(null);
  };

  // CREATE DEPARTMENT ACCOUNT
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess(null);

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.department
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/admin/departments/users", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        department: form.department,
      });

      setSuccess(response.data.user);
      setForm(INITIAL_FORM);
      setShowPassword(false);

      await fetchDepartmentUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create department account."
      );
    } finally {
      setLoading(false);
    }
  };

  // ACTIVATE OR DEACTIVATE ACCOUNT
  const handleStatusChange = async (member) => {
    const nextStatus = member.isActive === false;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${member.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setStatusLoadingId(member._id);
      setStaffError("");
      setStatusMessage("");

      const response = await API.patch(
        `/admin/departments/users/${member._id}/status`,
        { isActive: nextStatus }
      );

      setStaff((previous) =>
        previous.map((item) =>
          item._id === member._id
            ? { ...item, isActive: response.data.user.isActive }
            : item
        )
      );

      setStatusMessage(response.data.message);
    } catch (err) {
      setStaffError(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    } finally {
      setStatusLoadingId(null);
    }
  };

  // OPEN PASSWORD RESET MODAL
  const openPasswordModal = (member) => {
    setSelectedStaff(member);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordSuccess("");
    setShowNewPassword(false);
  };

  const closePasswordModal = () => {
    if (passwordLoading) return;

    setSelectedStaff(null);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordSuccess("");
  };

  // RESET DEPARTMENT STAFF PASSWORD
  const handlePasswordReset = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 8) {
      setPasswordError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await API.patch(
        `/admin/departments/users/${selectedStaff._id}/password`,
        { newPassword }
      );

      setPasswordSuccess(response.data.message);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const activeCount = staff.filter(
    (member) => member.isActive !== false
  ).length;

  const inactiveCount = staff.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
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

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs text-blue-600">Administrator</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <Link
          to="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600">
            DEPARTMENT MANAGEMENT
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Department Staff Management
          </h2>
          <p className="mt-2 max-w-2xl text-slate-500">
            Create accounts and manage registered department staff.
          </p>
        </div>

        {/* CREATE ACCOUNT */}
        <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_300px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserPlus size={23} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Create Department Account
                </h3>
                <p className="text-sm text-slate-500">
                  Register a new department staff member.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle size={19} />
                  Department account created successfully!
                </div>
                <p className="mt-2">Name: {success.name}</p>
                <p>Email: {success.email}</p>
                <p>Department: {success.department}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                  Staff Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter staff name"
                  minLength={2}
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="staff@department.gov.in"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  Initial Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="department" className="mb-2 block text-sm font-semibold text-slate-700">
                  Assign Department
                </label>
                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select a department</option>
                  {DEPARTMENTS.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus size={19} />
                    Create Department Account
                  </>
                )}
              </button>
            </form>
          </section>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <Building2 size={26} className="text-blue-600" />
              <h3 className="mt-3 font-bold text-slate-900">
                Private Registration
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Only authenticated administrators can create department
                accounts.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">Account Management</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Administrators can activate accounts, deactivate accounts,
                and reset department staff passwords.
              </p>
            </div>
          </aside>
        </div>

        {/* STAFF TABLE */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Users size={23} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Registered Department Staff
                </h3>
                <p className="text-sm text-slate-500">
                  View and manage department accounts.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchDepartmentUsers}
              disabled={staffLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={16} className={staffLoading ? "animate-spin" : ""} />
              Refresh Staff
            </button>
          </div>

          <div className="grid gap-4 border-b border-slate-100 p-6 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Staff</p>
              <p className="mt-1 text-2xl font-bold">{staff.length}</p>
            </div>
            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-sm text-green-700">Active Accounts</p>
              <p className="mt-1 text-2xl font-bold text-green-700">{activeCount}</p>
            </div>
            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-sm text-red-700">Inactive Accounts</p>
              <p className="mt-1 text-2xl font-bold text-red-700">{inactiveCount}</p>
            </div>
          </div>

          <div className="p-6">
            {statusMessage && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle size={18} />
                {statusMessage}
              </div>
            )}

            {staffError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {staffError}
              </div>
            )}

            {staffLoading ? (
              <div className="flex flex-col items-center py-12 text-slate-500">
                <Loader2 size={30} className="animate-spin text-blue-600" />
                <p className="mt-3 text-sm">Loading department staff...</p>
              </div>
            ) : staff.length === 0 ? (
              <div className="py-12 text-center">
                <Users size={35} className="mx-auto text-slate-400" />
                <h4 className="mt-3 font-semibold text-slate-800">
                  No department accounts found
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Create your first department account above.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-4">Staff Member</th>
                      <th className="px-4 py-4">Email Address</th>
                      <th className="px-4 py-4">Department</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Account Access</th>
                    </tr>
                  </thead>

                  <tbody>
                    {staff.map((member) => {
                      const isActive = member.isActive !== false;
                      const isUpdating = statusLoadingId === member._id;

                      return (
                        <tr key={member._id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                                {member.name?.charAt(0)?.toUpperCase() || "S"}
                              </div>
                              <span className="font-semibold text-slate-800">
                                {member.name}
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Mail size={15} className="text-slate-400" />
                              {member.email}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                              {member.department || "Not assigned"}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                              isActive
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-700"
                            }`}>
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleStatusChange(member)}
                                disabled={isUpdating}
                                className={`inline-flex min-w-[115px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-60 ${
                                  isActive
                                    ? "bg-red-50 text-red-700 hover:bg-red-100"
                                    : "bg-green-50 text-green-700 hover:bg-green-100"
                                }`}
                              >
                                {isUpdating ? (
                                  <Loader2 size={15} className="animate-spin" />
                                ) : (
                                  <Power size={15} />
                                )}
                                {isUpdating
                                  ? "Updating..."
                                  : isActive
                                    ? "Deactivate"
                                    : "Activate"}
                              </button>

                              <button
                                type="button"
                                onClick={() => openPasswordModal(member)}
                                className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                              >
                                <KeyRound size={15} />
                                Reset Password
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* PASSWORD RESET MODAL */}
      {selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <KeyRound size={23} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Reset Password
                  </h3>
                  <p className="text-sm text-slate-500">
                    Department staff account
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closePasswordModal}
                disabled={passwordLoading}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close password reset"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-800">
                {selectedStaff.name}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {selectedStaff.email}
              </p>
              <p className="mt-1 text-xs text-blue-600">
                {selectedStaff.department}
              </p>
            </div>

            {passwordError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <CheckCircle size={18} />
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label htmlFor="newPassword" className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setPasswordError("");
                      setPasswordSuccess("");
                    }}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setPasswordError("");
                    setPasswordSuccess("");
                  }}
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <p className="text-xs text-slate-500">
                Password must contain at least 8 characters.
              </p>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={passwordLoading}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <KeyRound size={17} />
                      Reset Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
