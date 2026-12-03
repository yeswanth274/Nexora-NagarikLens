
import {
  ShieldCheck,
  Code2,
  ArrowUpRight,
  MapPin,
  Sparkles,
  Heart,
} from "lucide-react";

const platformLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About NagarikLens", href: "#about" },
];

const featureLinks = [
  "AI Issue Detection",
  "Location-Based Reporting",
  "Smart Priority Scoring",
  "Transparent Tracking",
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#071f1b] px-5 pb-7 pt-16 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <a href="#home" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white">
                <ShieldCheck size={27} />
              </span>

              <span className="text-2xl font-bold tracking-tight">
                Nagarik<span className="text-emerald-400">Lens</span>
              </span>
            </a>

            <h2 className="mt-7 max-w-sm text-2xl font-bold leading-snug sm:text-3xl">
              See the Problem.
              <span className="block text-emerald-400">
                Spark the Change.
              </span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">
              An AI-powered smart governance platform connecting citizens
              and local authorities to report, track and resolve civic issues
              transparently.
            </p>

            <a
              href="https://github.com/yeswanth274/Nexora-NagarikLens"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 transition-all hover:border-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              <Code2 size={18} />
              Explore GitHub Repository
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[0.15em] text-emerald-400">
              Explore Platform
            </h3>

            <ul className="space-y-4">
              {platformLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[0.15em] text-emerald-400">
              Our Capabilities
            </h3>

            <ul className="space-y-4">
              {featureLinks.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-2 text-sm text-slate-400"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 py-7 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-emerald-400">
              <MapPin size={20} />
            </span>

            <div>
              <p className="text-sm font-semibold text-white">
                Building smarter communities
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Technology for transparent civic participation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
            <Sparkles size={14} />
            SolveX Hackathon 2026
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-500">
            © 2026 NagarikLens. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            Built with
            <Heart size={13} className="fill-emerald-400 text-emerald-400" />
            by
            <span className="font-semibold text-emerald-400">
              Team Nexora
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
