
import { useState } from "react";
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
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create department account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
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

      <main className="mx-auto max-w-5xl px-5 py-8">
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
            Create Department Account
          </h2>

          <p className="mt-2 max-w-2xl text-slate-500">
            Register department staff so they can securely log in and manage
            complaints assigned to their department.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserPlus size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Staff Account Details
                </h3>
                <p className="text-sm text-slate-500">
                  All fields are required.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertTriangle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-green-800">
                  <CheckCircle size={20} />
                  Department account created successfully!
                </div>

                <div className="mt-3 space-y-1 text-sm text-green-800">
                  <p>
                    <strong>Name:</strong> {success.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {success.email}
                  </p>
                  <p>
                    <strong>Department:</strong> {success.department}
                  </p>
                  <p>
                    <strong>Role:</strong> {success.role}
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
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
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter staff name"
                  minLength={2}
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Give the initial credentials securely to the department
                  staff member.
                </p>
              </div>

              <div>
                <label
                  htmlFor="department"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Assign Department
                </label>

                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                accounts. Department staff cannot register themselves through
                the public signup page.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">
                Account Setup
              </h3>

              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    1
                  </span>
                  Enter the staff details.
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    2
                  </span>
                  Select the correct department.
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    3
                  </span>
                  Create the account and share credentials securely.
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    4
                  </span>
                  Staff log in through the common login page.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
