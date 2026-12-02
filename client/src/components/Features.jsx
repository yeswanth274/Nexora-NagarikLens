
import {
  BrainCircuit,
  MapPin,
  CopyCheck,
  Gauge,
  LayoutDashboard,
  Activity,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Issue Detection",
    description: "Identify civic issues from uploaded photographs using Gemini AI.",
  },
  {
    icon: MapPin,
    title: "Location-Based Reporting",
    description: "Report issues with precise geographical coordinates.",
  },
  {
    icon: CopyCheck,
    title: "Duplicate Detection",
    description: "Identify potentially repeated complaints in nearby areas.",
  },
  {
    icon: Gauge,
    title: "Smart Priority Scoring",
    description: "Help authorities identify urgent issues using intelligent scoring.",
  },
  {
    icon: LayoutDashboard,
    title: "Admin Management",
    description: "Review, assign and manage complaints from one dashboard.",
  },
  {
    icon: Activity,
    title: "Live Status Tracking",
    description: "Follow complaints through every stage of resolution.",
  },
];

export default function Features() {
  return (
    <section className="features section" id="features">
      <div className="section-heading">
        <span>OUR CAPABILITIES</span>
        <h2>Everything needed for smarter communities</h2>
        <p>Technology that makes civic participation easier and more transparent.</p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">
                <Icon size={27} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
