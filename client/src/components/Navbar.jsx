
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Building2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <ShieldCheck size={30} />
        <span>
          Nagarik
          <span className="brand-accent">Lens</span>
        </span>
      </Link>

      <div className={`nav-links ${open ? "active" : ""}`}>
        {!user && (
          <>
            <a href="/#home" onClick={closeMenu}>Home</a>
            <a href="/#features" onClick={closeMenu}>Features</a>
            <a href="/#how-it-works" onClick={closeMenu}>
              How It Works
            </a>
            <a href="/#about" onClick={closeMenu}>About</a>

            <Link to="/login" className="nav-login" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="nav-button" onClick={closeMenu}>
              Get Started
            </Link>
          </>
        )}

        {user?.role === "citizen" && (
          <>
            <Link to="/dashboard" onClick={closeMenu}>
              Dashboard
            </Link>

            <Link to="/report" onClick={closeMenu}>
              Report Issue
            </Link>

            <button className="nav-login" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}

        {user?.role === "admin" && (
          <>
            <Link to="/admin" onClick={closeMenu}>
              <LayoutDashboard size={16} />
              Admin Dashboard
            </Link>

            <Link to="/admin/departments" onClick={closeMenu}>
              <Building2 size={16} />
              Departments
            </Link>

            <button className="nav-login" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}

        {user?.role === "department" && (
          <>
            <Link to="/department" onClick={closeMenu}>
              <Building2 size={16} />
              Department Dashboard
            </Link>

            <button className="nav-login" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}
      </div>

      <button
        className="menu-button"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
      >
        {open ? <X /> : <Menu />}
      </button>
    </nav>
  );
}
