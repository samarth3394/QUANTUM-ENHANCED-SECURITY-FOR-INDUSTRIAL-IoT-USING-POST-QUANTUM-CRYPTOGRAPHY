export default function StatCard({ label, value, sub, icon: Icon, accent = "#38bdf8" }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value" style={{ color: accent }}>
          {value}
        </div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      {Icon && (
        <div
          style={{
            padding: "0.55rem",
            borderRadius: "10px",
            background: "rgba(56, 189, 248, 0.1)",
            color: accent,
          }}
        >
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
