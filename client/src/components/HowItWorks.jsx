
import {
  Camera,
  BrainCircuit,
  Building2,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Capture the Issue",
    description:
      "Spot a civic problem? Upload a photograph, select its location and describe the issue in a few simple steps.",
    icon: Camera,
    label: "Citizen reporting",
  },
  {
    number: "02",
    title: "AI Analyzes the Image",
    description:
      "Gemini AI helps identify the reported issue and provides analysis to support classification and prioritization.",
    icon: BrainCircuit,
    label: "Intelligent analysis",
  },
  {
    number: "03",
    title: "Authorities Take Action",
    description:
      "Administrators review complaints, assign the responsible department and coordinate the next steps.",
    icon: Building2,
    label: "Official response",
  },
  {
    number: "04",
    title: "Track the Resolution",
    description:
      "Citizens can follow complaint status and view its activity timeline as authorities work towards resolution.",
    icon: MapPin,
    label: "Transparent progress",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-emerald-50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-[0.16em] text-emerald-800">
            <Sparkles size={15} />
            SIMPLE PROCESS
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            From reporting to
            <span className="block text-emerald-700">
              real-world action.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
            A transparent process that connects citizens, intelligent
            technology and local authorities to improve our communities.
          </p>
        </div>

        <div className="relative grid gap-7 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-9 hidden border-t-2 border-dashed border-emerald-200 lg:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article key={step.number} className="relative">
                <div className="relative z-10 mb-8 flex items-center justify-between">
                  <div className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl border border-emerald-100 bg-white text-emerald-700 shadow-[0_8px_25px_rgba(4,120,87,0.10)]">
                    <Icon size={30} strokeWidth={1.7} />
                  </div>

                  <span className="text-4xl font-bold tracking-tight text-emerald-100">
                    {step.number}
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_15px_35px_rgba(4,120,87,0.09)]">
                  <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 size={13} />
                    {step.label}
                  </span>

                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-semibold text-slate-400">
                      STEP {step.number}
                    </span>

                    {index !== steps.length - 1 && (
                      <ArrowRight
                        size={18}
                        className="text-emerald-600"
                      />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-14 rounded-2xl bg-[#064e3b] px-7 py-9 text-center sm:px-12">
          <div className="mx-auto flex max-w-3xl flex-col items-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
              <Sparkles size={24} />
            </div>

            <h3 className="text-2xl font-bold text-white sm:text-3xl">
              Every report can spark a change.
            </h3>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100/80">
              Be part of a community where civic problems are visible,
              progress is transparent and every voice matters.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
