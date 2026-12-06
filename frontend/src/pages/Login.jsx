import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, ShieldCheck, User } from "lucide-react";
import { authAPI } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authAPI.login(username, password);
      localStorage.setItem("iiot_token", res.data.token);
      localStorage.setItem("iiot_user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check Flask backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        background:
          "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.25) 0%, transparent 45%), linear-gradient(180deg, #3b63a8 0%, #5883c7 45%, #8bb0e3 100%)",
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "2.1rem",
          background: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(16px)",
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "14px",
              background: "#dbeafe",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "0.75rem",
            }}
          >
            <ShieldCheck size={30} color="#1d4ed8" />
          </div>
          <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
            Quantum IoT Shield
          </h1>
          <p style={{ fontSize: "0.84rem", color: "#64748b", marginTop: "0.25rem" }}>
            Sign in to your QuantumShield Cloud workspace
          </p>
        </div>

        {error && <div className="banner banner-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.35rem", fontWeight: 600 }}>
              Username
            </label>
            <div style={{ position: "relative" }}>
              <User size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.35rem", fontWeight: 600 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                type="password"
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginTop: "0.4rem", padding: "0.7rem" }}>
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.1rem", fontSize: "0.82rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <div style={{ color: "#64748b" }}>
            New to QuantumShield?{" "}
            <Link to="/signup" style={{ color: "#2563eb", textDecoration: "none", fontWeight: 600 }}>
              Create a free workspace
            </Link>
          </div>
          <Link to="/" style={{ color: "#64748b", textDecoration: "none", fontWeight: 600 }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
