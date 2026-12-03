
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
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
  Search,
  Activity,
  UserRound,
  LockKeyhole,
  ChevronDown,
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

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        member.name?.toLowerCase().includes(query) ||
        member.email?.toLowerCase().includes(query) ||
        member.department?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && member.isActive !== false) ||
        (statusFilter === "inactive" && member.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, statusFilter]);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

  return (
    <div className="min-h-screen bg-[#f5f8f7] text-slate-800">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1450px] items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-700 p-2.5 text-white shadow-lg shadow-emerald-700/20">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Nagarik<span className="text-emerald-700">Lens</span>
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Smart Governance Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs font-medium text-emerald-700">
                Administrator
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1450px] px-5 py-8 lg:px-8">
        <Link
          to="/admin"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        {/* PAGE INTRO */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <Building2 size={14} />
              Administration / Departments
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Department Management
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage department staff, control account access, and maintain
              secure access to civic complaint operations.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <Activity size={17} className="text-emerald-600" />
            <span className="font-semibold">Staff administration</span>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            {
              label: "Total Staff",
              value: staff.length,
              icon: Users,
              style: "bg-emerald-50 text-emerald-700",
              description: "Registered department accounts",
            },
            {
              label: "Active Accounts",
              value: activeCount,
              icon: CheckCircle2,
              style: "bg-teal-50 text-teal-700",
              description: "Accounts with access enabled",
            },
            {
              label: "Inactive Accounts",
              value: inactiveCount,
              icon: AlertTriangle,
              style: "bg-rose-50 text-rose-700",
              description: "Accounts with access disabled",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${item.style}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CREATE ACCOUNT SECTION */}
        <div className="mb-8 grid items-start gap-6 xl:grid-cols-[1fr_340px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
                  <UserPlus size={22} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Create Department Account
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Register a new department staff member.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {error && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <AlertTriangle size={19} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 size={19} />
                    Department account created successfully!
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-emerald-900">
                    <p>Name: {success.name}</p>
                    <p>Email: {success.email}</p>
                    <p>Department: {success.department}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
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
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-700"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="department"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Assign Department
                    </label>

                    <div className="relative">
                      <select
                        id="department"
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                        required
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="">Select a department</option>
                        {DEPARTMENTS.map((department) => (
                          <option key={department} value={department}>
                            {department}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    Password must contain at least 8 characters.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <UserPlus size={18} />
                        Create Department Account
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* SECURITY INFORMATION */}
          <aside className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/10">
              <div className="inline-flex rounded-xl bg-white/15 p-3">
                <LockKeyhole size={25} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                Secure Staff Registration
              </h3>

              <p className="mt-2 text-sm leading-6 text-emerald-50">
                Department accounts are created through the authenticated
                administrator portal.
              </p>

              <div className="mt-5 flex items-center gap-2 border-t border-white/15 pt-4 text-xs font-semibold text-emerald-100">
                <ShieldCheck size={16} />
                Administrator access required
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Account Controls
              </h3>

              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                    <Power size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Access Management
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Activate or deactivate staff accounts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                    <KeyRound size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Password Control
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Reset passwords when account recovery is needed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* STAFF DIRECTORY */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
                <Users size={22} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Department Staff Directory
                </h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Search and manage registered department accounts.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchDepartmentUsers}
              disabled={staffLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={staffLoading ? "animate-spin" : ""}
              />
              Refresh Staff
            </button>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or department..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <div className="relative sm:w-48">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={`${inputClass} appearance-none pr-10`}
              >
                <option value="all">All Accounts</option>
                <option value="active">Active Accounts</option>
                <option value="inactive">Inactive Accounts</option>
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {statusMessage && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 size={18} />
                {statusMessage}
              </div>
            )}

            {staffError && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <AlertTriangle size={18} />
                {staffError}
              </div>
            )}

            {staffLoading ? (
              <div className="flex flex-col items-center py-16 text-slate-500">
                <Loader2 size={32} className="animate-spin text-emerald-700" />
                <p className="mt-3 text-sm font-medium">
                  Loading department staff...
                </p>
              </div>
            ) : staff.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Users size={27} />
                </div>
                <h4 className="mt-4 font-bold text-slate-800">
                  No department accounts found
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Create your first department account above.
                </p>
              </div>
            ) : filteredStaff.length === 0 ? (
              <div className="py-14 text-center">
                <Search size={28} className="mx-auto text-slate-400" />
                <h4 className="mt-3 font-bold text-slate-800">
                  No matching staff found
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search term or account filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                  className="mt-4 text-sm font-bold text-emerald-700 hover:text-emerald-900"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-bold text-slate-800">
                      {filteredStaff.length}
                    </span>{" "}
                    of {staff.length} staff accounts
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                        <th className="px-4 py-4 font-bold">Staff Member</th>
                        <th className="px-4 py-4 font-bold">Email Address</th>
                        <th className="px-4 py-4 font-bold">Department</th>
                        <th className="px-4 py-4 font-bold">Status</th>
                        <th className="px-4 py-4 font-bold">Account Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStaff.map((member) => {
                        const isActive = member.isActive !== false;
                        const isUpdating = statusLoadingId === member._id;

                        return (
                          <tr
                            key={member._id}
                            className="border-b border-slate-100 transition last:border-0 hover:bg-emerald-50/30"
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                                  {member.name?.charAt(0)?.toUpperCase() || "S"}
                                </div>

                                <div>
                                  <p className="font-bold text-slate-800">
                                    {member.name}
                                  </p>
                                  <p className="mt-0.5 text-xs text-slate-400">
                                    Department Staff
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Mail size={15} className="text-slate-400" />
                                {member.email}
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <span className="inline-flex rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                                {member.department || "Not assigned"}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                                  isActive
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isActive ? "bg-emerald-500" : "bg-rose-500"
                                  }`}
                                />
                                {isActive ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(member)}
                                  disabled={isUpdating}
                                  className={`inline-flex min-w-[110px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition disabled:opacity-60 ${
                                    isActive
                                      ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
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
                                  className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-emerald-100 hover:text-emerald-800"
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
              </>
            )}
          </div>
        </section>
      </main>

      {/* PASSWORD RESET MODAL */}
      {selectedStaff && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePasswordModal();
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
                  <KeyRound size={22} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Reset Password
                  </h3>
                  <p className="text-sm text-slate-500">
                    Update department staff credentials
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closePasswordModal}
                disabled={passwordLoading}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close password reset"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                    {selectedStaff.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">
                      {selectedStaff.name}
                    </p>
                    <p className="truncate text-sm text-slate-500">
                      {selectedStaff.email}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs font-semibold text-emerald-700">
                  {selectedStaff.department}
                </p>
              </div>

              {passwordError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertTriangle size={17} />
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  <CheckCircle2 size={18} />
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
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
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-700"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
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
                    className={inputClass}
                  />
                </div>

                <p className="text-xs text-slate-400">
                  Password must contain at least 8 characters.
                </p>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    disabled={passwordLoading}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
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
        </div>
      )}
    </div>
  );
}
