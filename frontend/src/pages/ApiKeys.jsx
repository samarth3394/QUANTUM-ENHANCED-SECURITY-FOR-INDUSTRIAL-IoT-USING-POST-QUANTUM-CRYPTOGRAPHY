import { useEffect, useState } from "react";
import { Copy, Key, Plus, Terminal, Trash2 } from "lucide-react";
import { API_BASE_URL, saasAPI } from "../services/api";

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState("");
  const [newSecret, setNewSecret] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const loadKeys = async () => {
    try {
      const res = await saasAPI.getApiKeys();
      setKeys(res.data.api_keys || []);
    } catch {
      setError("Failed to load API keys.");
    }
  };

  useEffect(() => {
    loadKeys();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setNewSecret("");
    try {
      const res = await saasAPI.createApiKey({ name: name || "Edge Gateway Key" });
      setNewSecret(res.data.plaintext_key);
      setName("");
      await loadKeys();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create API key.");
    }
  };

  const handleRevoke = async (id) => {
    await saasAPI.revokeApiKey(id);
    await loadKeys();
  };

  const copySecret = () => {
    navigator.clipboard.writeText(newSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sampleCurl = `curl -X POST ${API_BASE_URL}/api/v1/ingest \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${newSecret || "qsh_live_YOUR_API_KEY"}" \\
  -d '{"device_id":"IIOT-TEMP-01","sensor_type":"Temperature","value":44.2,"unit":"°C"}'`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div className="page-header">
        <div>
          <h2>API Keys & Edge SDK</h2>
          <p>Connect real industrial gateways or edge devices to QuantumShield Cloud</p>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {newSecret && (
        <div className="banner banner-success" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
          <div>
            <strong>New API Key Created (copy now — shown only once):</strong>
            <div style={{ fontFamily: "monospace", marginTop: "0.3rem", fontSize: "0.9rem" }}>{newSecret}</div>
          </div>
          <button className="btn" onClick={copySecret}>
            <Copy size={15} /> {copied ? "Copied!" : "Copy Key"}
          </button>
        </div>
      )}

      {/* Create Key Form */}
      <div className="card">
        <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>Generate New API Key</h3>
        <form onSubmit={handleCreate} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: "240px" }}
            placeholder="Key label (e.g. Factory Floor Gateway #1)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button className="btn" type="submit">
            <Plus size={16} /> Create API Key
          </button>
        </form>
      </div>

      {/* Keys Table */}
      <div className="card">
        <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>Active & Revoked Keys</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Key Prefix</th>
                <th>Scopes</th>
                <th>Last Used</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)", padding: "1.5rem" }}>
                    No API keys yet. Create one above to stream external IoT telemetry.
                  </td>
                </tr>
              ) : (
                keys.map((k) => (
                  <tr key={k.id}>
                    <td style={{ fontWeight: 600 }}>
                      <Key size={14} style={{ marginRight: "0.4rem", verticalAlign: "middle" }} />
                      {k.name}
                    </td>
                    <td style={{ fontFamily: "monospace" }}>{k.key_prefix}</td>
                    <td>{k.scopes}</td>
                    <td>{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "Never"}</td>
                    <td>
                      {k.revoked_at ? (
                        <span className="badge badge-red">Revoked</span>
                      ) : (
                        <span className="badge badge-green">Active</span>
                      )}
                    </td>
                    <td>
                      {!k.revoked_at && (
                        <button className="btn btn-outline" onClick={() => handleRevoke(k.id)}>
                          <Trash2 size={14} /> Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SDK Quickstart */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.6rem" }}>
          <Terminal size={18} color="#2563eb" />
          <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Telemetry Ingest Quickstart</h3>
        </div>
        <pre
          style={{
            background: "#0f172a",
            color: "#e2e8f0",
            padding: "1rem",
            borderRadius: "10px",
            overflowX: "auto",
            fontSize: "0.82rem",
            lineHeight: 1.5,
          }}
        >
          {sampleCurl}
        </pre>
      </div>
    </div>
  );
}
