import { useEffect, useState } from "react";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { iotAPI, securityAPI } from "../services/api";

const ATTACK_OPTIONS = [
  { key: "data_tampering", label: "1. Data Tampering Attack", desc: "Flips a byte in AES-256-GCM ciphertext" },
  { key: "unauthorized_device", label: "2. Unauthorized Device Access", desc: "Sends packet from ROGUE-DEVICE-99" },
  { key: "invalid_signature", label: "3. Invalid Digital Signature", desc: "Corrupts ML-DSA-65 signature bytes" },
  { key: "replay_attack", label: "4. Replay Attack", desc: "Resends previously accepted message_id & seq" },
  { key: "modified_message", label: "5. Modified Sensor Message", desc: "Alters sensor value keeping old signature" },
];

export default function AttackSimulation() {
  const [devices, setDevices] = useState([]);
  const [targetDevice, setTargetDevice] = useState("IIOT-TEMP-01");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    iotAPI.getDevices().then((res) => setDevices(res.data.devices || []));
  }, []);

  const runAttack = async (attackKey) => {
    setBusy(true);
    try {
      const res = await securityAPI.simulateAttack(attackKey, targetDevice);
      setResult(res.data);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Controlled Cyberattack Simulation</h1>
          <p className="page-subtitle">
            Local test harness verifying PQC + AES-256-GCM + IDS detection against five attack vectors
          </p>
        </div>
        <select
          className="select"
          style={{ width: "240px" }}
          value={targetDevice}
          onChange={(e) => setTargetDevice(e.target.value)}
        >
          {devices.map((d) => (
            <option key={d.device_id} value={d.device_id}>
              Target: {d.device_id}
            </option>
          ))}
        </select>
      </div>

      <div className="grid-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {ATTACK_OPTIONS.map((atk) => (
          <div className="card" key={atk.key} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.9rem" }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: "0.35rem" }}>{atk.label}</div>
              <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{atk.desc}</div>
            </div>
            <button className="btn btn-red" disabled={busy} onClick={() => runAttack(atk.key)}>
              <ShieldAlert size={15} /> Simulate Attack
            </button>
          </div>
        ))}
      </div>

      {result && (
        <div className="card">
          <div className="card-title">
            <ShieldAlert size={18} color="#ef4444" /> Intrusion Detection Result: {result.attack_label}
          </div>
          <div className={`banner ${result.detected ? "banner-success" : "banner-error"}`}>
            <strong>{result.detected ? "ATTACK DETECTED & BLOCKED" : "NOT DETECTED"}</strong> —{" "}
            {result.detection_reason}
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
            <strong>Simulated Action:</strong> {result.payload_summary}
          </p>
          <div className="grid-4" style={{ marginBottom: 0 }}>
            {Object.entries(result.checks || {}).map(([checkName, passed]) => (
              <div key={checkName} className="stat-card" style={{ padding: "0.85rem" }}>
                <div>
                  <div className="stat-label">{checkName.replaceAll("_", " ")}</div>
                  <div style={{ marginTop: "0.25rem", fontWeight: 600, color: passed ? "#34d399" : "#f87171" }}>
                    {passed ? "Passed" : "Rejected"}
                  </div>
                </div>
                {passed ? <CheckCircle2 color="#34d399" size={20} /> : <XCircle color="#f87171" size={20} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
