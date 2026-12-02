
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <a href="#home" className="brand">
          <ShieldCheck size={26} />
          Nagarik<span className="brand-accent">Lens</span>
        </a>

        <p>See the Problem. Spark the Change.</p>
      </div>

      <a
        href="https://github.com/yeswanth274/Nexora-NagarikLens"
        target="_blank"
        rel="noreferrer"
      >
        GitHub Repository
      </a>

      <p>© 2026 Team Nexora. Built for SolveX Hackathon.</p>
    </footer>
  );
}
