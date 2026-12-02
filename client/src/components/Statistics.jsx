
const stats = [
  ["AI", "Powered Issue Analysis"],
  ["24/7", "Complaint Accessibility"],
  ["100%", "Transparent Tracking"],
];

export default function Statistics() {
  return (
    <section className="statistics" id="about">
      {stats.map(([value, label]) => (
        <div className="stat-item" key={label}>
          <h2>{value}</h2>
          <p>{label}</p>
        </div>
      ))}
    </section>
  );
}
