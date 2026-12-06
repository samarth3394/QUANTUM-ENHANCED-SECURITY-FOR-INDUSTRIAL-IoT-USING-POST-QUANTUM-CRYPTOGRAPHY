import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { authAPI } from "../services/api";

const PLAN_OPTIONS = [
  { id: "starter", label: "Starter — Free (5 devices, 10k calls/mo)" },
  { id: "pro", label: "Pro — $49/mo (50 devices, 250k calls/mo)" },
  { id: "enterprise", label: "Enterprise — $199/mo (1,000 devices, 5M calls/mo)" },
];

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPlan = searchParams.get("plan") || "starter";

  const [orgName, setOrgName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState(
    ["starter", "pro", "enterprise"].includes(initialPlan) ? initialPlan : "starter"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authAPI.signup({
        org_name: orgName,
        full_name: fullName,
        email,
        username: email,
        password,
        plan,
      });
      localStorage.setItem("iiot_token", res.data.token);
      localStorage.setItem("iiot_user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Could not create workspace.");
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
          maxWidth: "460px",
          padding: "2.1rem",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(16px)",
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.4rem" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#dbeafe",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "0.7rem",
            }}
          >
            <ShieldCheck size={28} color="#1d4ed8" />
          </div>
          <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
            Create Your QuantumShield Workspace
          </h1>
          <p style={{ fontSize: "0.84rem", color: "#64748b", marginTop: "0.25rem" }}>
            Deploy Post-Quantum IoT security in seconds
          </p>
        </div>

        {error && <div className="banner banner-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.3rem", fontWeight: 600 }}>
              Organization / Company Name
            </label>
            <div style={{ position: "relative" }}>
              <Building2 size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                placeholder="Acme Robotics Inc."
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.3rem", fontWeight: 600 }}>
              Full Name
            </label>
            <div style={{ position: "relative" }}>
              <User size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                placeholder="Alex Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.3rem", fontWeight: 600 }}>
              Work Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                type="email"
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                placeholder="alex@acmerobotics.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.3rem", fontWeight: 600 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: "12px", top: "12px", color: "#94a3b8" }} />
              <input
                type="password"
                className="input"
                style={{ paddingLeft: "2.3rem" }}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.82rem", color: "#475569", marginBottom: "0.3rem", fontWeight: 600 }}>
              Subscription Plan
            </label>
            <select className="input" value={plan} onChange={(e) => setPlan(e.target.value)}>
              {PLAN_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <button className="btn" type="submit" disabled={loading} style={{ width: "100%", marginTop: "0.35rem", padding: "0.72rem" }}>
            {loading ? "Provisioning Workspace..." : "Create Free Workspace"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1rem", fontSize: "0.82rem", color: "#64748b" }}>
          Already have a workspace?{" "}
          <Link to="/login" style={{ color: "#2563eb", textDecoration: "none", fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
