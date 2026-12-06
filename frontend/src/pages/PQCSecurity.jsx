import { useEffect, useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { cryptoAPI } from "../services/api";

export default function PQCSecurity() {
  const [kem, setKem] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const loadStatus = async () => {
    const [statRes, evRes] = await Promise.all([cryptoAPI.getStatus(), cryptoAPI.getEvents(15)]);
    setKem(statRes.data.kem);
    setEvents(evRes.data.events || []);
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleKeyExchange = async () => {
    setLoading(true);
    try {
      const res = await cryptoAPI.keyExchange("SYSTEM-GATEWAY");
      setKem(res.data);
      setNotice(`Established new ML-KEM-768 + HKDF-SHA256 session key (${res.data.key_id}).`);
      loadStatus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Post-Quantum Key Management (ML-KEM-768)</h1>
          <p className="page-subtitle">
            NIST FIPS 203 Key Encapsulation + HKDF-SHA256 session key derivation (private keys stay on server)
          </p>
        </div>
        <button className="btn" onClick={handleKeyExchange} disabled={loading}>
          <RefreshCw size={15} /> {loading ? "Exchanging..." : "Perform ML-KEM Key Exchange"}
        </button>
      </div>

      {notice && <div className="banner banner-success">{notice}</div>}

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="card-title">
          <KeyRound size={18} color="#38bdf8" /> Active Session Key Metadata
        </div>
        {kem?.status === "established" ? (
          <div className="grid-4" style={{ marginBottom: 0 }}>
            <div>
              <div className="stat-label">Key ID</div>
              <div className="mono" style={{ marginTop: "0.3rem" }}>{kem.key_id}</div>
            </div>
            <div>
              <div className="stat-label">Public Key / Ciphertext</div>
              <div style={{ marginTop: "0.3rem" }}>
                {kem.public_key_bytes} B / {kem.ciphertext_bytes} B
              </div>
            </div>
            <div>
              <div className="stat-label">Derived AES Key</div>
              <div style={{ marginTop: "0.3rem", color: "#16a34a", fontWeight: 700 }}>
                {kem.derived_aes_key_bits}-bit (HKDF-SHA256)
              </div>
            </div>
            <div>
              <div className="stat-label">Exchange Time</div>
              <div style={{ marginTop: "0.3rem" }}>{kem.key_exchange_ms} ms</div>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <div className="stat-label">Public Key Preview (Private Key Never Exposed)</div>
              <div className="mono" style={{ marginTop: "0.25rem", color: "var(--accent-cyan)" }}>
                {kem.public_key_preview}
              </div>
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--text-secondary)" }}>
            No ML-KEM session key established yet. Click <strong>Perform ML-KEM Key Exchange</strong> to generate keys.
          </p>
        )}
      </div>

      <div className="card">
        <div className="card-title">Cryptographic Audit Events</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Event</th>
                <th>Algorithm</th>
                <th>Key ID</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td className="mono">{ev.created_at?.slice(11, 19)}</td>
                  <td>{ev.event_type}</td>
                  <td>{ev.algorithm}</td>
                  <td className="mono">{ev.key_id}</td>
                  <td>
                    <span className={`badge ${ev.status === "success" ? "badge-green" : "badge-red"}`}>
                      {ev.status}
                    </span>
                  </td>
                  <td>{ev.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
