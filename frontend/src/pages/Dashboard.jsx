import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Cpu,
  KeyRound,
  Lock,
  PenTool,
  Play,
  ShieldAlert,
  Square,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "../components/StatCard";
import { cryptoAPI, iotAPI, securityAPI } from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [simStatus, setSimStatus] = useState({ running: false, online_devices: 0, offline_devices: 0 });
  const [pqcStatus, setPqcStatus] = useState({ kem: {}, signature: {} });
  const [alerts, setAlerts] = useState([]);
  const [logSummary, setLogSummary] = useState({ total_attacks: 0, detected_attacks: 0, open_alerts: 0 });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [devRes, senRes, simRes, pqcRes, alertRes, logRes] = await Promise.all([
        iotAPI.getDevices(),
        iotAPI.getSensors(30),
        iotAPI.getSimulationStatus(),
        cryptoAPI.getStatus(),
        securityAPI.getAlerts(8),
        securityAPI.getLogs(10),
      ]);
      setDevices(devRes.data.devices || []);
      setReadings(senRes.data.readings || []);
      setSimStatus(simRes.data.status || {});
      setPqcStatus(pqcRes.data || {});
      setAlerts(alertRes.data.alerts || []);
      setLogSummary(logRes.data.summary || {});
    } catch {
      // Handled gracefully by interceptor or banner
    }
  }, []);

  useEffect(() => {
    loadAll();
    const timer = setInterval(loadAll, 4000);
    return () => clearInterval(timer);
  }, [loadAll]);

  const handleStart = async () => {
    setBusy(true);
    try {
      await iotAPI.startSimulation(2);
      setNotice("Virtual IoT sensor simulation started.");
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    try {
      await iotAPI.stopSimulation();
      setNotice("Virtual IoT sensor simulation stopped.");
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const handleKeyExchange = async () => {
    setBusy(true);
    try {
      const res = await cryptoAPI.keyExchange("SYSTEM-GATEWAY");
      setNotice(`ML-KEM-768 key exchange established (${res.data.key_id}, ${res.data.key_exchange_ms} ms).`);
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  const latestByType = {};
  for (const r of readings) {
    if (!latestByType[r.sensor_type]) {
      latestByType[r.sensor_type] = r;
    }
  }

  const chartData = [...readings]
    .slice(0, 20)
    .reverse()
    .map((r, idx) => ({
      idx: idx + 1,
      device: r.device_id,
      value: r.value,
      type: r.sensor_type,
    }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Security Operations Dashboard</h1>
          <p className="page-subtitle">
            Real-time overview of virtual Industrial IoT sensors, Post-Quantum Cryptography, and IDS alerts
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button className="btn btn-green" onClick={handleStart} disabled={busy || simStatus.running}>
            <Play size={15} /> Start Simulation
          </button>
          <button className="btn btn-red" onClick={handleStop} disabled={busy || !simStatus.running}>
            <Square size={15} /> Stop Simulation
          </button>
          <button className="btn" onClick={handleKeyExchange} disabled={busy}>
            <KeyRound size={15} /> ML-KEM Key Exchange
          </button>
          <button className="btn btn-outline" onClick={() => navigate("/logs")}>
            View Security Logs
          </button>
        </div>
      </div>

      {notice && <div className="banner banner-info">{notice}</div>}

      <div className="grid-4">
        <StatCard label="Total IoT Devices" value={devices.length} sub="Virtual Industrial Sensors" icon={Cpu} />
        <StatCard
          label="Active / Online"
          value={simStatus.online_devices ?? 0}
          sub={simStatus.running ? "Simulation Running" : "Simulation Idle"}
          icon={Wifi}
          accent="#10b981"
        />
        <StatCard
          label="Offline Devices"
          value={simStatus.offline_devices ?? 0}
          sub="Simulated Disconnects"
          icon={WifiOff}
          accent="#f59e0b"
        />
        <StatCard
          label="Attacks Detected"
          value={logSummary.detected_attacks ?? 0}
          sub={`${logSummary.open_alerts ?? 0} open security alerts`}
          icon={ShieldAlert}
          accent="#ef4444"
        />
      </div>

      <div className="grid-4">
        {["Temperature", "Pressure", "Humidity", "Vibration", "Gas"].map((type) => {
          const item = latestByType[type];
          return (
            <StatCard
              key={type}
              label={`${type} Sensor`}
              value={item ? `${item.value} ${item.unit}` : "--"}
              sub={item ? `${item.device_id} (${item.status})` : "Start simulation to stream"}
              icon={Activity}
              accent={item?.status === "abnormal" ? "#ef4444" : "#38bdf8"}
            />
          );
        })}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <Lock size={18} color="#38bdf8" /> Cryptographic Subsystem Status
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.88rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>ML-KEM-768 Key Exchange (FIPS 203)</span>
              <span className={`badge ${pqcStatus.kem?.status === "established" ? "badge-green" : "badge-amber"}`}>
                {pqcStatus.kem?.status || "not_established"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>AES-256-GCM Session Encryption</span>
              <span className={`badge ${pqcStatus.kem?.status === "established" ? "badge-green" : "badge-amber"}`}>
                {pqcStatus.kem?.status === "established" ? "256-bit key ready" : "pending KEM"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>ML-DSA-65 Digital Signature (FIPS 204)</span>
              <span className={`badge ${pqcStatus.signature?.status === "active" ? "badge-green" : "badge-cyan"}`}>
                {pqcStatus.signature?.status || "auto-ready"}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <Activity size={18} color="#10b981" /> Recent Sensor Telemetry Trend
          </div>
          <div style={{ height: "210px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="device" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a" }} />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <PenTool size={18} color="#f59e0b" /> Recent Security Events & Alerts
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Device</th>
                <th>Message</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--text-muted)", textAlign: "center" }}>
                    No security alerts recorded yet.
                  </td>
                </tr>
              ) : (
                alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="mono">{a.created_at?.slice(11, 19)}</td>
                    <td>{a.alert_type}</td>
                    <td>
                      <span className={`badge ${a.severity === "critical" ? "badge-red" : "badge-amber"}`}>
                        {a.severity}
                      </span>
                    </td>
                    <td className="mono">{a.device_id}</td>
                    <td>{a.message}</td>
                    <td>
                      <span className={`badge ${a.status === "open" ? "badge-red" : "badge-green"}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
