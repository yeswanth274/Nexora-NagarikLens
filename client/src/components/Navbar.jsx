
import { useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    ["Home", "#home"],
    ["Features", "#features"],
    ["How It Works", "#how-it-works"],
    ["About", "#about"],
  ];

  return (
    <nav className="navbar">
      <a href="#home" className="brand">
        <ShieldCheck size={30} />
        <span>Nagarik<span className="brand-accent">Lens</span></span>
      </a>

      <div className={`nav-links ${open ? "active" : ""}`}>
        {links.map(([label, href]) => (
          <a key={label} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a href="/login" className="nav-login">Login</a>
        <a href="/register" className="nav-button">Get Started</a>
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
