import { useCallback, useEffect, useState } from "react";
import { Check, FileWarning, RefreshCw } from "lucide-react";
import { securityAPI } from "../services/api";

export default function SecurityLogs() {
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({});

  const loadLogs = useCallback(async () => {
    const [aRes, lRes] = await Promise.all([securityAPI.getAlerts(50), securityAPI.getLogs(50)]);
    setAlerts(aRes.data.alerts || []);
    setLogs(lRes.data.logs || []);
    setSummary(lRes.data.summary || {});
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleResolve = async (id) => {
    await securityAPI.resolveAlert(id);
    loadLogs();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Security Alerts & Attack Logs</h1>
          <p className="page-subtitle">
            Total Attacks: {summary.total_attacks ?? 0} | Detected: {summary.detected_attacks ?? 0} | Open Alerts:{" "}
            {summary.open_alerts ?? 0}
          </p>
        </div>
        <button className="btn btn-outline" onClick={loadLogs}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="card-title">
          <FileWarning size={18} color="#f59e0b" /> Security Alerts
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
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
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
                  <td>
                    {a.status === "open" && (
                      <button
                        className="btn btn-green"
                        style={{ padding: "0.3rem 0.65rem", fontSize: "0.76rem" }}
                        onClick={() => handleResolve(a.id)}
                      >
                        <Check size={13} /> Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Attack Simulation Audit Logs</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Attack Type</th>
                <th>Target Device</th>
                <th>Summary</th>
                <th>Detected</th>
                <th>IDS Reason</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="mono">{l.created_at?.slice(11, 19)}</td>
                  <td>{l.attack_type}</td>
                  <td className="mono">{l.target_device_id}</td>
                  <td>{l.payload_summary}</td>
                  <td>
                    <span className={`badge ${l.detected ? "badge-green" : "badge-red"}`}>
                      {l.detected ? "Blocked" : "Missed"}
                    </span>
                  </td>
                  <td>{l.detection_reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
