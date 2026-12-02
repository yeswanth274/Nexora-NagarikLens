
const steps = [
  ["01", "Report an Issue", "Upload a photograph and provide its location."],
  ["02", "AI Analysis", "AI identifies the issue and suggests its severity."],
  ["03", "Authority Action", "Administrators review and assign the complaint."],
  ["04", "Track Resolution", "Citizens follow updates until resolution."],
];

export default function HowItWorks() {
  return (
    <section className="section how-section" id="how-it-works">
      <div className="section-heading">
        <span>SIMPLE PROCESS</span>
        <h2>From problem to solution</h2>
        <p>A transparent process that connects citizens with authorities.</p>
      </div>

      <div className="steps-grid">
        {steps.map(([number, title, description]) => (
          <article className="step-card" key={number}>
            <span>{number}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
