
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Building2,
  ArrowRight,
  FilePlus2,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login", { replace: true });
  };

  const publicLinks = [
    { label: "Home", href: "/#home" },
    { label: "Features", href: "/#features" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "About", href: "/#about" },
  ];

  const linkClass =
    "text-sm font-semibold text-slate-600 transition-colors duration-200 hover:text-emerald-700";

  const actionClass =
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all duration-200";

  const mobileLinkClass =
    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800";

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 shadow-[0_3px_20px_rgba(15,23,42,0.035)] backdrop-blur-xl">
      <nav className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">

        {/* BRAND */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3"
          onClick={closeMenu}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15 transition-transform duration-300 group-hover:scale-105">
            <ShieldCheck size={26} strokeWidth={2} />
          </span>

          <span className="text-[22px] font-extrabold tracking-tight text-slate-900">
            Nagarik<span className="text-emerald-700">Lens</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-7 lg:flex">

          {!user && (
            <>
              {publicLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={linkClass}
                >
                  {link.label}
                </a>
              ))}

              <Link to="/login" className={linkClass}>
                Login
              </Link>

              <Link
                to="/register"
                className={`${actionClass} bg-emerald-700 text-white shadow-md shadow-emerald-900/10 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-lg`}
              >
                Get Started
                <ArrowRight size={16} />
              </Link>
            </>
          )}

          {user?.role === "citizen" && (
            <>
              <Link
                to="/dashboard"
                className={`${linkClass} inline-flex items-center gap-2 ${
                  isActive("/dashboard") ? "text-emerald-700" : ""
                }`}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <Link
                to="/report"
                className={`${actionClass} bg-emerald-700 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-800`}
              >
                <FilePlus2 size={17} />
                Report an Issue
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className={`${actionClass} border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600`}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}

          {user?.role === "admin" && (
            <>
              <Link
                to="/admin"
                className={`${linkClass} inline-flex items-center gap-2 ${
                  isActive("/admin") ? "text-emerald-700" : ""
                }`}
              >
                <LayoutDashboard size={17} />
                Admin Dashboard
              </Link>

              <Link
                to="/admin/departments"
                className={`${linkClass} inline-flex items-center gap-2 ${
                  isActive("/admin/departments") ? "text-emerald-700" : ""
                }`}
              >
                <Building2 size={17} />
                Departments
              </Link>

              <Link
                to="/admin/map"
                className={`${linkClass} inline-flex items-center gap-2 ${
                  isActive("/admin/map") ? "text-emerald-700" : ""
                }`}
              >
                <LayoutDashboard size={17} />
                Complaint Map
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className={`${actionClass} border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600`}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}

          {user?.role === "department" && (
            <>
              <Link
                to="/department"
                className={`${linkClass} inline-flex items-center gap-2 ${
                  isActive("/department") ? "text-emerald-700" : ""
                }`}
              >
                <Building2 size={17} />
                Department Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className={`${actionClass} border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600`}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 lg:hidden"
          onClick={() => setOpen((previous) => !previous)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {open && (
        <div className="border-t border-slate-100 bg-white px-5 pb-6 pt-4 shadow-xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">

            {!user && (
              <>
                {publicLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={closeMenu}
                    className={mobileLinkClass}
                  >
                    {link.label}
                  </a>
                ))}

                <Link
                  to="/login"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <UserRound size={18} />
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className={`${actionClass} mt-2 w-full bg-emerald-700 text-white hover:bg-emerald-800`}
                >
                  Get Started
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            {user?.role === "citizen" && (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <Link
                  to="/report"
                  onClick={closeMenu}
                  className={`${actionClass} mt-2 w-full bg-emerald-700 text-white hover:bg-emerald-800`}
                >
                  <FilePlus2 size={17} />
                  Report an Issue
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}

            {user?.role === "admin" && (
              <>
                <Link
                  to="/admin"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <LayoutDashboard size={18} />
                  Admin Dashboard
                </Link>

                <Link
                  to="/admin/departments"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <Building2 size={18} />
                  Departments
                </Link>

                <Link
                  to="/admin/map"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <LayoutDashboard size={18} />
                  Complaint Map
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}

            {user?.role === "department" && (
              <>
                <Link
                  to="/department"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <Building2 size={18} />
                  Department Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
