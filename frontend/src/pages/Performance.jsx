import { useEffect, useState } from "react";
import { BarChart3, Play } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { performanceAPI } from "../services/api";

export default function Performance() {
  const [results, setResults] = useState([]);
  const [disclaimer, setDisclaimer] = useState("");
  const [loading, setLoading] = useState(false);

  const loadBenchmarks = async (run = false) => {
    setLoading(true);
    try {
      const res = await performanceAPI.getResults(run);
      setResults(res.data.results || []);
      setDisclaimer(res.data.disclaimer || "");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBenchmarks(false);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Cryptographic Performance Analysis</h1>
          <p className="page-subtitle">
            Traditional (RSA-2048, AES-256-GCM) vs Post-Quantum (ML-KEM-768, ML-DSA-65)
          </p>
        </div>
        <button className="btn" onClick={() => loadBenchmarks(true)} disabled={loading}>
          <Play size={15} /> {loading ? "Benchmarking..." : "Run Live Benchmark"}
        </button>
      </div>

      {disclaimer && <div className="banner banner-info">{disclaimer}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <BarChart3 size={18} color="#38bdf8" /> Execution Time Comparison (ms)
          </div>
          <div style={{ height: "270px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="algorithm" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a" }} />
                <Legend />
                <Bar dataKey="keygen_ms" name="Keygen (ms)" fill="#38bdf8" />
                <Bar dataKey="operation_ms" name="Sign / Enc (ms)" fill="#a855f7" />
                <Bar dataKey="verify_or_decrypt_ms" name="Verify / Dec (ms)" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <BarChart3 size={18} color="#a855f7" /> Key & Output Sizes (Bytes)
          </div>
          <div style={{ height: "270px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="algorithm" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a" }} />
                <Legend />
                <Bar dataKey="public_key_bytes" name="Public Key (B)" fill="#f59e0b" />
                <Bar dataKey="ciphertext_or_sig_bytes" name="Ciphertext / Sig (B)" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Detailed Benchmark Table</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Category</th>
                <th>Keygen (ms)</th>
                <th>Enc / Sign (ms)</th>
                <th>Dec / Verify (ms)</th>
                <th>Public Key (B)</th>
                <th>Ciphertext / Sig (B)</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.algorithm}>
                  <td><strong>{r.algorithm}</strong></td>
                  <td>{r.category}</td>
                  <td>{r.keygen_ms}</td>
                  <td>{r.operation_ms}</td>
                  <td>{r.verify_or_decrypt_ms}</td>
                  <td>{r.public_key_bytes}</td>
                  <td>{r.ciphertext_or_sig_bytes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
