
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <div className="hero-badge">
          <ShieldCheck size={16} />
          AI-Powered Smart Governance
        </div>

        <h1>
          See the Problem.
          <span> Spark the Change.</span>
        </h1>

        <p>
          Report civic issues, track their progress, and help build
          cleaner, safer and smarter communities with NagarikLens.
        </p>

        <div className="hero-actions">
          <a href="/report" className="primary-button">
            Report an Issue <ArrowRight size={18} />
          </a>

          <a href="#features" className="secondary-button">
            Explore Features
          </a>
        </div>

        <div className="hero-trust">
          <MapPin size={17} />
          <span>Making every community count.</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="visual-card">
          <div className="visual-top">
            <span>Community Overview</span>
            <span className="live-dot">● Live Preview</span>
          </div>

          <div className="visual-map">
            <div className="map-grid"></div>
            <div className="map-pin pin-one">●</div>
            <div className="map-pin pin-two">●</div>
            <div className="map-pin pin-three">●</div>
            <div className="map-label">Civic Issue Map</div>
          </div>

          <div className="visual-bottom">
            <div>
              <strong>AI Detection</strong>
              <span>Smart issue identification</span>
            </div>
            <ShieldCheck color="#16a34a" size={30} />
          </div>
        </div>
      </div>
    </section>
  );
}
