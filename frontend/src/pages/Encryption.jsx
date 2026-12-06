import { useState } from "react";
import { Lock, ShieldAlert, Unlock } from "lucide-react";
import { cryptoAPI } from "../services/api";

export default function Encryption() {
  const [payloadText, setPayloadText] = useState(
    '{"device_id":"IIOT-TEMP-01","sensor_type":"Temperature","value":48.6,"unit":"°C"}'
  );
  const [encrypted, setEncrypted] = useState(null);
  const [decrypted, setDecrypted] = useState(null);
  const [error, setError] = useState("");

  const handleEncrypt = async () => {
    setError("");
    setDecrypted(null);
    try {
      let parsed = payloadText;
      try {
        parsed = JSON.parse(payloadText);
      } catch {
        // Keep raw string if not JSON
      }
      const res = await cryptoAPI.encrypt(parsed, "IIOT-TEMP-01");
      setEncrypted(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Encryption failed.");
    }
  };

  const handleDecrypt = async (overrideCiphertext = null) => {
    if (!encrypted) return;
    setError("");
    try {
      const res = await cryptoAPI.decrypt(
        encrypted.nonce,
        overrideCiphertext || encrypted.ciphertext,
        "IIOT-TEMP-01"
      );
      setDecrypted(res.data);
    } catch (err) {
      setDecrypted(err.response?.data || { verified: false, error: "Decryption rejected." });
    }
  };

  const handleTamperTest = () => {
    if (!encrypted) return;
    const tampered =
      (encrypted.ciphertext.startsWith("A") ? "B" : "A") + encrypted.ciphertext.slice(1);
    handleDecrypt(tampered);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AES-256-GCM Sensor Data Encryption</h1>
          <p className="page-subtitle">
            Authenticated encryption with unique 96-bit nonce per operation using the ML-KEM-derived key
          </p>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <Lock size={18} color="#38bdf8" /> 1. Sensor Payload Input
          </div>
          <textarea
            className="textarea mono"
            rows={5}
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
          />
          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem", flexWrap: "wrap" }}>
            <button className="btn" onClick={handleEncrypt}>
              <Lock size={15} /> Encrypt Data
            </button>
            <button className="btn btn-green" onClick={() => handleDecrypt()} disabled={!encrypted}>
              <Unlock size={15} /> Decrypt & Verify Tag
            </button>
            <button className="btn btn-red" onClick={handleTamperTest} disabled={!encrypted}>
              <ShieldAlert size={15} /> Tamper Ciphertext & Test
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">2. Encrypted Output & Authentication Tag</div>
          {encrypted ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.84rem" }}>
              <div><strong>Key ID:</strong> <span className="mono">{encrypted.key_id}</span></div>
              <div><strong>Nonce (Base64):</strong> <span className="mono">{encrypted.nonce}</span></div>
              <div><strong>GCM Auth Tag (Hex):</strong> <span className="mono">{encrypted.auth_tag_hex}</span></div>
              <div>
                <strong>Ciphertext (Base64):</strong>
                <div className="mono" style={{ marginTop: "0.25rem", color: "var(--accent-cyan)" }}>
                  {encrypted.ciphertext}
                </div>
              </div>
              <div><strong>Time:</strong> {encrypted.encrypt_ms} ms</div>
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Click Encrypt Data to generate ciphertext.</p>
          )}
        </div>
      </div>

      {decrypted && (
        <div className="card">
          <div className="card-title">3. Decryption & Tag Verification Result</div>
          <div className={`banner ${decrypted.verified ? "banner-success" : "banner-error"}`} style={{ marginBottom: "0.75rem" }}>
            {decrypted.verified
              ? `Verified & Decrypted in ${decrypted.decrypt_ms} ms`
              : decrypted.error}
          </div>
          {decrypted.verified && (
            <pre className="mono" style={{ background: "var(--bg-secondary)", padding: "0.9rem", borderRadius: "8px" }}>
              {JSON.stringify(decrypted.plaintext, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
