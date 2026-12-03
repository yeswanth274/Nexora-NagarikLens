
import {
  BrainCircuit,
  Clock3,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  {
    value: "AI",
    label: "Powered Issue Analysis",
    description: "Smarter civic reporting",
    icon: BrainCircuit,
  },
  {
    value: "24/7",
    label: "Complaint Accessibility",
    description: "Report issues anytime",
    icon: Clock3,
  },
  {
    value: "Every Step",
    label: "Transparent Tracking",
    description: "Follow complaint progress",
    icon: ShieldCheck,
  },
];

export default function Statistics() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-y border-emerald-100 bg-[#f0fdf7] px-5 py-14 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-[0.18em] text-emerald-700">
              THE NAGARIKLENS ADVANTAGE
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Governance, made smarter.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-6 text-slate-500">
            Bringing intelligent technology and transparent civic
            participation together.
          </p>
        </div>

        <div className="grid overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:grid-cols-3">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.label}
                className={`group relative p-7 transition-colors duration-300 hover:bg-emerald-50/60 sm:p-9 ${
                  index !== 0
                    ? "border-t border-emerald-100 sm:border-l sm:border-t-0"
                    : ""
                }`}
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-700 group-hover:text-white">
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"
                  />
                </div>

                <h3 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {stat.value}
                </h3>

                <p className="mt-2 font-semibold text-slate-800">
                  {stat.label}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {stat.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
