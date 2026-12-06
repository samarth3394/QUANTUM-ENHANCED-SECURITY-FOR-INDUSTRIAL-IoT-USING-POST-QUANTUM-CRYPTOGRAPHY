import { useState } from "react";
import { CheckCircle2, PenTool, ShieldAlert } from "lucide-react";
import { cryptoAPI } from "../services/api";

export default function DigitalSignature() {
  const [messageText, setMessageText] = useState(
    '{"device_id":"IIOT-PRES-02","sensor_type":"Pressure","value":5.42,"unit":"bar","seq":12}'
  );
  const [signed, setSigned] = useState(null);
  const [verifyRes, setVerifyRes] = useState(null);

  const parseMsg = (text) => {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const handleSign = async () => {
    setVerifyRes(null);
    const res = await cryptoAPI.sign(parseMsg(messageText), "IIOT-PRES-02");
    setSigned(res.data);
  };

  const handleVerify = async (customMessage = null) => {
    if (!signed) return;
    try {
      const res = await cryptoAPI.verify(
        customMessage || parseMsg(messageText),
        signed.signature,
        "IIOT-PRES-02"
      );
      setVerifyRes(res.data);
    } catch (err) {
      setVerifyRes(err.response?.data || { verified: false, reason: "Signature verification failed." });
    }
  };

  const handleTamperVerify = () => {
    if (!signed) return;
    handleVerify({ tampered: true, value: 999.9 });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">ML-DSA-65 Digital Signature & Verification</h1>
          <p className="page-subtitle">
            NIST FIPS 204 post-quantum digital signatures ensuring message authenticity and integrity
          </p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <PenTool size={18} color="#38bdf8" /> 1. Sensor Message
          </div>
          <textarea
            className="textarea mono"
            rows={5}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
          />
          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem", flexWrap: "wrap" }}>
            <button className="btn" onClick={handleSign}>
              <PenTool size={15} /> Sign with ML-DSA-65
            </button>
            <button className="btn btn-green" onClick={() => handleVerify()} disabled={!signed}>
              <CheckCircle2 size={15} /> Verify Signature
            </button>
            <button className="btn btn-red" onClick={handleTamperVerify} disabled={!signed}>
              <ShieldAlert size={15} /> Modify Message & Verify
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-title">2. Generated ML-DSA-65 Signature</div>
          {signed ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.84rem" }}>
              <div><strong>Key ID:</strong> <span className="mono">{signed.key_id}</span></div>
              <div><strong>Signature Size:</strong> {signed.signature_bytes} bytes</div>
              <div><strong>Sign Time:</strong> {signed.sign_ms} ms</div>
              <div><strong>Message SHA-256:</strong> <span className="mono">{signed.message_sha256}</span></div>
              <div>
                <strong>Signature (Base64 preview):</strong>
                <div className="mono" style={{ marginTop: "0.25rem", color: "var(--accent-cyan)" }}>
                  {signed.signature.slice(0, 140)}...
                </div>
              </div>
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Click Sign with ML-DSA-65 to generate a signature.</p>
          )}
        </div>
      </div>

      {verifyRes && (
        <div className="card">
          <div className="card-title">3. Verification Result</div>
          <div className={`banner ${verifyRes.verified ? "banner-success" : "banner-error"}`} style={{ marginBottom: 0 }}>
            <strong>{verifyRes.verified ? "VALID SIGNATURE" : "INVALID / REJECTED"}:</strong>{" "}
            {verifyRes.reason}
          </div>
        </div>
      )}
    </div>
  );
}
