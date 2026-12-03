
import {
  BrainCircuit,
  MapPin,
  CopyCheck,
  Gauge,
  LayoutDashboard,
  Activity,
  Map,
  Building2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    number: "01",
    title: "AI-Powered Issue Detection",
    description:
      "Analyze uploaded civic issue photographs with Gemini AI to identify problems and support smarter reporting.",
  },
  {
    icon: MapPin,
    number: "02",
    title: "Location-Based Reporting",
    description:
      "Connect every complaint with its geographical location to help authorities understand where action is needed.",
  },
  {
    icon: CopyCheck,
    number: "03",
    title: "Duplicate Detection",
    description:
      "Identify potentially repeated complaints in nearby areas and help administrators review duplicate reports.",
  },
  {
    icon: Gauge,
    number: "04",
    title: "Smart Priority Scoring",
    description:
      "Prioritize civic issues using severity, safety, public impact and complaint age.",
  },
  {
    icon: Map,
    number: "05",
    title: "Interactive Issue Maps",
    description:
      "Visualize reported civic problems geographically and explore complaint locations and priority levels.",
  },
  {
    icon: Activity,
    number: "06",
    title: "Transparent Tracking",
    description:
      "Follow complaint progress through activity timelines and status updates from submission to resolution.",
  },
  {
    icon: LayoutDashboard,
    number: "07",
    title: "Admin Dashboard",
    description:
      "Give administrators a centralized workspace to review complaints, manage priorities and assign departments.",
  },
  {
    icon: Building2,
    number: "08",
    title: "Department Management",
    description:
      "Manage department accounts and help authorized staff handle complaints assigned to their department.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#f8fafc] px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-emerald-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-[0.16em] text-emerald-800">
            <Sparkles size={15} />
            OUR CAPABILITIES
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Technology for
            <span className="block text-emerald-700">
              smarter communities.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
            From intelligent issue detection to transparent complaint tracking,
            NagarikLens brings citizens and local authorities closer together.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="group relative rounded-2xl border border-slate-200/80 bg-white p-7 shadow-[0_4px_24px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-200 hover:shadow-[0_18px_40px_rgba(4,120,87,0.10)]"
              >
                <div className="mb-8 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-700 group-hover:text-white">
                    <Icon size={23} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-semibold tracking-wider text-slate-300">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold leading-snug text-slate-900">
                  {feature.title}
                </h3>

                <p className="text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold text-emerald-700">
                    NagarikLens
                  </span>
                  <ArrowUpRight
                    size={17}
                    className="text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"
                  />
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-7 sm:flex-row sm:px-10">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Better reporting. Smarter governance.
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Every reported issue is an opportunity to improve our communities.
            </p>
          </div>

          <a
            href="#home"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-emerald-800 hover:shadow-lg hover:shadow-emerald-900/15"
          >
            Explore NagarikLens
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
