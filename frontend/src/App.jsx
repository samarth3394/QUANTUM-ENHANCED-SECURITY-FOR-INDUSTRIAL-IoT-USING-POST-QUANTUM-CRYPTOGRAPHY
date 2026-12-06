import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:5000";

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/health`)
      .then((res) => setHealth(res.data))
      .catch(() =>
        setError("Backend not reachable yet. Start Flask on port 5000.")
      );
  }, []);

  return (
    <main style={{ maxWidth: "760px", margin: "4rem auto", padding: "2rem" }}>
      <h1 style={{ fontSize: "1.75rem", marginBottom: "0.75rem", color: "#38bdf8" }}>
        Quantum-Enhanced Industrial IoT Security
      </h1>
      <p style={{ color: "#94a3b8", marginBottom: "1.5rem" }}>
        Phase 1: Environment Setup Verification (React + Vite + Flask + PQC)
      </p>

      <section
        style={{
          background: "#111827",
          border: "1px solid #1e293b",
          borderRadius: "10px",
          padding: "1.25rem",
        }}
      >
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>
          Backend Connection Status
        </h2>
        {health ? (
          <div style={{ color: "#34d399", lineHeight: 1.7 }}>
            <div>Status: {health.status}</div>
            <div>Backend: {health.backend}</div>
            <div>PQC Library: {health.pqc_library}</div>
          </div>
        ) : (
          <div style={{ color: error ? "#f87171" : "#fbbf24" }}>
            {error || "Checking Flask backend at http://127.0.0.1:5000..."}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
