
import { Link } from "react-router-dom";
import {
  ArrowRight,
  MapPin,
  ShieldCheck,
  BrainCircuit,
  Clock3,
  Sparkles,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Hero() {
  const { user } = useAuth();

  const reportPath = user ? "/report" : "/login";

  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <div className="hero-badge">
          <span className="hero-badge-icon">
            <Sparkles size={15} />
          </span>
          AI-POWERED SMART GOVERNANCE
        </div>

        <h1>
          See the Problem.
          <span> Spark the Change.</span>
        </h1>

        <p>
          An AI-powered smart governance platform connecting citizens and
          local authorities to report, track, prioritize, and resolve civic
          issues transparently.
        </p>

        <div className="hero-actions">
          <Link to={reportPath} className="primary-button">
            Report an Issue
            <ArrowRight size={18} />
          </Link>

          <a href="#features" className="secondary-button">
            Explore Features
          </a>
        </div>

        <div className="hero-trust">
          <span className="hero-trust-icon">
            <ShieldCheck size={17} />
          </span>
          <span>Building cleaner, safer and smarter communities.</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-glow" />

        <div className="visual-card">
          <div className="visual-top">
            <div>
              <span className="visual-overline">NAGARIKLENS PLATFORM</span>
              <h3>Smart Civic Overview</h3>
            </div>

            <span className="visual-status">
              <span className="status-indicator" />
              Platform Preview
            </span>
          </div>

          <div className="visual-map">
            <div className="map-grid" />

            <div className="map-road map-road-one" />
            <div className="map-road map-road-two" />
            <div className="map-road map-road-three" />

            <div className="map-pin pin-one">
              <MapPin size={25} />
            </div>

            <div className="map-pin pin-two">
              <MapPin size={25} />
            </div>

            <div className="map-pin pin-three">
              <MapPin size={25} />
            </div>

            <div className="map-label">
              <MapPin size={14} />
              Illustrative city map
            </div>
          </div>

          <div className="visual-insights">
            <div className="insight-icon">
              <BrainCircuit size={23} />
            </div>

            <div className="insight-content">
              <strong>AI-powered issue analysis</strong>
              <span>Intelligent civic issue identification</span>
            </div>

            <div className="insight-check">
              <ShieldCheck size={23} />
            </div>
          </div>

          <div className="visual-bottom">
            <div className="visual-mini-card">
              <Activity size={17} />
              <span>Transparent tracking</span>
            </div>

            <div className="visual-mini-card">
              <Clock3 size={17} />
              <span>Complaint updates</span>
            </div>
          </div>
        </div>

        <div className="floating-card floating-card-top">
          <div className="floating-icon">
            <BrainCircuit size={19} />
          </div>
          <div>
            <strong>Smart Analysis</strong>
            <span>AI-assisted reporting</span>
          </div>
        </div>

        <div className="floating-card floating-card-bottom">
          <div className="floating-icon green-icon">
            <ShieldCheck size={19} />
          </div>
          <div>
            <strong>Citizen First</strong>
            <span>Transparent governance</span>
          </div>
        </div>
      </div>
    </section>
  );
}
