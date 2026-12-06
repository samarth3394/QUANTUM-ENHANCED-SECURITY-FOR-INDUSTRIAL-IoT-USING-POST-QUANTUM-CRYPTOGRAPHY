import {
  Activity,
  Droplets,
  Flame,
  Gauge,
  Lock,
  Power,
  Radio,
  ShieldCheck,
  Thermometer,
} from "lucide-react";

const SENSOR_META = {
  Temperature: { icon: Thermometer, color: "#ea580c", bg: "#ffedd5" },
  Pressure: { icon: Gauge, color: "#2563eb", bg: "#dbeafe" },
  Humidity: { icon: Droplets, color: "#0284c7", bg: "#e0f2fe" },
  Vibration: { icon: Activity, color: "#7c3aed", bg: "#f3e8ff" },
  Gas: { icon: Flame, color: "#dc2626", bg: "#fee2e2" },
};

export default function VirtualFactoryView({
  devices = [],
  readings = [],
  running = false,
  onToggleDevice,
}) {
  const latestMap = {};
  for (const r of readings) {
    if (!latestMap[r.device_id]) {
      latestMap[r.device_id] = r;
    }
  }

  const onlineCount = devices.filter((d) => d.status === "online").length;

  return (
    <div className="card" style={{ marginBottom: "1.25rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <div className="card-title" style={{ marginBottom: 0 }}>
          <Radio size={18} color="#2563eb" /> Virtual Factory Floor — Live Device Visualization
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span className={`badge ${running ? "badge-green" : "badge-amber"}`}>
            {running ? "Streaming Live Packets" : "Simulator Idle"}
          </span>
          <span className="badge badge-cyan">{onlineCount} / {devices.length} Online</span>
        </div>
      </div>

      {/* 5 Visual Hardware-Style Virtual Devices */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))",
          gap: "0.95rem",
          marginBottom: "1.1rem",
        }}
      >
        {devices.map((dev) => {
          const meta = SENSOR_META[dev.sensor_type] || SENSOR_META.Temperature;
          const Icon = meta.icon;
          const latest = latestMap[dev.device_id];
          const isOnline = dev.status === "online";
          const isAbnormal = latest?.status === "abnormal";

          const pct = latest
            ? Math.max(
                4,
                Math.min(
                  100,
                  ((latest.value - dev.min_range) / (dev.max_range - dev.min_range || 1)) * 100
                )
              )
            : 0;

          let ledClass = "led-offline";
          if (isOnline) {
            ledClass = isAbnormal ? "led-alert" : running ? "led-live" : "led-idle";
          }

          return (
            <div
              key={dev.device_id}
              style={{
                background: isOnline ? "#ffffff" : "#f1f5f9",
                border: `1.5px solid ${
                  !isOnline ? "#cbd5e1" : isAbnormal ? "#fca5a5" : "#bfdbfe"
                }`,
                borderRadius: "14px",
                padding: "1rem",
                opacity: isOnline ? 1 : 0.72,
                transition: "all 0.2s ease",
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
              }}
            >
              {/* Top hardware header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      background: meta.bg,
                      color: meta.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <div>
                    <div className="mono" style={{ fontWeight: 700, fontSize: "0.76rem" }}>
                      {dev.device_id}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{dev.sensor_type}</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <span className={`led-dot ${ledClass}`} title={dev.status} />
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, color: isOnline ? "#15803d" : "#64748b" }}>
                    {isOnline ? "ON" : "OFF"}
                  </span>
                </div>
              </div>

              {/* Digital LCD Readout */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  padding: "0.6rem 0.75rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span
                    style={{
                      fontSize: "1.35rem",
                      fontWeight: 800,
                      color: !isOnline ? "#94a3b8" : isAbnormal ? "#dc2626" : "#0f172a",
                    }}
                  >
                    {isOnline && latest ? `${latest.value} ${latest.unit}` : "--"}
                  </span>
                  {isOnline && latest && (
                    <span className={`badge ${isAbnormal ? "badge-red" : "badge-green"}`}>
                      {latest.status}
                    </span>
                  )}
                </div>

                {/* Live gauge bar */}
                <div
                  style={{
                    height: "6px",
                    background: "#e2e8f0",
                    borderRadius: "999px",
                    marginTop: "0.5rem",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${isOnline ? pct : 0}%`,
                      height: "100%",
                      background: isAbnormal ? "#dc2626" : meta.color,
                      transition: "width 0.35s ease",
                    }}
                  />
                </div>
                <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "0.3rem" }}>
                  Normal: {dev.min_normal}–{dev.max_normal} {dev.unit}
                </div>
              </div>

              {/* Animated PQC data stream bar */}
              {isOnline && running ? (
                <div className="packet-stream-bar" title="Transmitting encrypted packets" />
              ) : (
                <div style={{ height: "4px", background: "#e2e8f0", borderRadius: "999px" }} />
              )}

              {onToggleDevice && (
                <button
                  className={`btn ${isOnline ? "btn-outline" : "btn-green"}`}
                  style={{ padding: "0.35rem 0.65rem", fontSize: "0.75rem", width: "100%" }}
                  onClick={() => onToggleDevice(dev.device_id)}
                >
                  <Power size={13} />
                  {isOnline ? "Power Off Sensor" : "Power On Sensor"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Central PQC Gateway Node */}
      <div
        style={{
          background: "linear-gradient(90deg, #eff6ff 0%, #dbeafe 50%, #eff6ff 100%)",
          border: "1px solid #bfdbfe",
          borderRadius: "12px",
          padding: "0.75rem 1rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          fontSize: "0.82rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 700, color: "#1e3a8a" }}>
          <ShieldCheck size={18} color="#2563eb" />
          PQC Security Gateway &amp; IDS Pipeline
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", color: "#1e40af" }}>
          <span className="badge badge-cyan">ML-KEM-768</span>
          <span>→</span>
          <span className="badge badge-cyan"><Lock size={11} /> AES-256-GCM</span>
          <span>→</span>
          <span className="badge badge-cyan">ML-DSA-65</span>
          <span>→</span>
          <span className="badge badge-green">SQLite &amp; Dashboard</span>
        </div>
      </div>
    </div>
  );
}
