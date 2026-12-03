
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Mail,
  LockKeyhole,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await login(
        form.email.trim().toLowerCase(),
        form.password
      );

      const role = response?.user?.role;

      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else if (role === "department") {
        navigate("/department", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to log in. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-500/10";

  return (
    <div className="min-h-screen bg-[#f5f8f7]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT: BRANDING PANEL */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#0f766e] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

          <Link to="/" className="relative z-10 flex w-fit items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
              <ShieldCheck size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                NagarikLens
              </h1>
              <p className="text-xs font-medium text-emerald-100">
                Smart Governance Platform
              </p>
            </div>
          </Link>

          <div className="relative z-10 my-12 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-emerald-50 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Building better communities together
            </div>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
              See the Problem.
              <br />
              <span className="text-emerald-200">
                Spark the Change.
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-base leading-8 text-emerald-50/90">
              Connect with your local authorities, report civic issues,
              and follow every step towards a better, smarter community.
            </p>

            {/* DECORATIVE CITY / GOVERNANCE CARD */}
            <div className="mt-10 max-w-md rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">Community Overview</p>
                  <p className="mt-1 text-xs text-emerald-100">
                    A smarter way to report civic issues
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-300/20 p-3 text-emerald-100">
                  <MapPin size={23} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <CheckCircle2 size={19} className="text-emerald-200" />
                  <p className="mt-3 text-sm font-bold">Transparent</p>
                  <p className="mt-1 text-xs text-emerald-100">
                    Track complaint updates
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <ShieldCheck size={19} className="text-emerald-200" />
                  <p className="mt-3 text-sm font-bold">AI Powered</p>
                  <p className="mt-1 text-xs text-emerald-100">
                    Smarter issue analysis
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-950/25 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-300/20">
                  <CheckCircle2 size={18} className="text-emerald-200" />
                </div>
                <div>
                  <p className="text-xs font-bold">
                    Your voice matters
                  </p>
                  <p className="text-[11px] text-emerald-100">
                    Together, we can improve our neighbourhoods.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-emerald-100/70">
            © {new Date().getFullYear()} NagarikLens. Building better cities together.
          </p>
        </section>

        {/* RIGHT: LOGIN FORM */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">

            {/* MOBILE BRANDING */}
            <Link to="/" className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="rounded-xl bg-emerald-700 p-2.5 text-white">
                <ShieldCheck size={25} />
              </div>

              <div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  Nagarik<span className="text-emerald-700">Lens</span>
                </h1>
                <p className="text-xs text-slate-500">
                  Smart Governance Platform
                </p>
              </div>
            </Link>

            <div className="mb-8">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <ShieldCheck size={14} />
                SECURE ACCOUNT ACCESS
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Welcome back
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Sign in to your NagarikLens account and continue making
                a difference in your community.
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    disabled={loading}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-bold text-slate-700"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    disabled={loading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-700"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign In to NagarikLens
                    <ArrowRight
                      size={18}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* REGISTER LINK */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-center">
              <p className="text-sm text-slate-600">
                Don't have an account yet?
              </p>

              <Link
                to="/register"
                className="mt-2 inline-flex items-center gap-2 text-sm font-extrabold text-emerald-700 transition hover:text-emerald-900"
              >
                Create your account
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your account access is protected.
            </div>

            <p className="mt-5 text-center text-xs text-slate-400">
              <Link to="/" className="transition hover:text-emerald-700">
                ← Back to Home
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
