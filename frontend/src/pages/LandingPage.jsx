import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Check,
  CheckCircle2,
  Cpu,
  KeyRound,
  LayoutDashboard,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import "../styles/landing.css";

const CAPABILITIES = [
  {
    name: "ML-KEM-768 Key Exchange",
    spec: "NIST FIPS 203 + HKDF-SHA256",
    detail: "Establishes 256-bit quantum-safe session keys with server-side key isolation.",
  },
  {
    name: "AES-256-GCM Telemetry",
    spec: "Unique 96-bit Nonce",
    detail: "Authenticated encryption on every sensor packet with tag verification.",
  },
  {
    name: "ML-DSA-65 Signatures",
    spec: "NIST FIPS 204",
    detail: "Verifies packet integrity and blocks tampered or replayed readings.",
  },
  {
    name: "Virtual IIoT & Edge API",
    spec: "100% Software + REST Ingest",
    detail: "Run 1-click virtual factory sensors or stream real devices via API keys.",
  },
];

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    summary: "5 devices · 10k API calls/mo · 2 seats",
    cta: "Start Free",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$49",
    summary: "50 devices · 250k API calls/mo · 10 seats",
    cta: "Choose Pro",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$199",
    summary: "1,000 devices · 5M API calls/mo · 100 seats",
    cta: "Choose Enterprise",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [quickInput, setQuickInput] = useState("");
  const isLoggedIn = Boolean(localStorage.getItem("iiot_token"));

  const handleLaunch = (e) => {
    if (e) e.preventDefault();
    navigate(isLoggedIn ? "/dashboard" : "/signup");
  };

  return (
    <div className="sky-landing" id="home">
      <div className="sky-container">
        {/* Top Navigation */}
        <header className="sky-nav">
          <a href="#home" className="sky-brand">
            <ShieldCheck size={22} />
            <span>QUANTUM SHIELD</span>
          </a>

          <nav className="sky-links">
            <a href="#home" className="sky-link active">Overview</a>
            <a href="#preview" className="sky-link">Console</a>
            <a href="#capabilities" className="sky-link">Security</a>
            <a href="#pricing" className="sky-link">Pricing</a>
          </nav>

          <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
            {!isLoggedIn && (
              <button
                className="sky-nav-btn"
                style={{ background: "rgba(255,255,255,0.18)", color: "#fff" }}
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
            )}
            <button
              className="sky-nav-btn"
              onClick={() => navigate(isLoggedIn ? "/dashboard" : "/signup")}
            >
              {isLoggedIn ? "Open Dashboard" : "Get Started"}
            </button>
          </div>
        </header>

        {/* Hero */}
        <section className="sky-hero">
          <h1 className="sky-hero-title">
            Your Sensors. Your Keys.
            <br />
            Quantum Security is here.
          </h1>
          <p className="sky-hero-sub">
            Post-Quantum Cryptography for Industrial IoT. Simulate virtual sensor fleets,
            manage ML-KEM-768 keys, and monitor intrusions from one workspace.
          </p>

          <form className="sky-pill-form" onSubmit={handleLaunch}>
            <input
              className="sky-pill-input"
              type="text"
              placeholder="you@company.com"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
            />
            <button type="submit" className="sky-pill-cta">
              {isLoggedIn ? "Open Console" : "Start Free"}
            </button>
          </form>
        </section>

        {/* Frosted-Glass Dashboard Preview */}
        <section id="preview" className="glass-frame">
          <div className="glass-app">
            <aside className="glass-sidebar">
              <div className="glass-side-brand">
                <ShieldCheck size={18} color="#2563eb" />
                <span>Quantum IIoT</span>
              </div>
              <div className="glass-side-item active">
                <LayoutDashboard size={15} /> Overview
              </div>
              <div className="glass-side-item">
                <Cpu size={15} /> IoT Devices
              </div>
              <div className="glass-side-item">
                <Activity size={15} /> Live Sensors
              </div>
              <div className="glass-side-item">
                <KeyRound size={15} /> ML-KEM Keys
              </div>
              <div className="glass-side-item">
                <Lock size={15} /> AES-256-GCM
              </div>
              <div className="glass-side-item">
                <ShieldAlert size={15} /> Attack Sim
              </div>
            </aside>

            <div className="glass-main">
              <div className="glass-topbar">
                <div className="glass-search">
                  <Search size={14} />
                  <span>Search sensors, keys, alerts...</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.78rem", color: "#475569" }}>
                  <span style={{ background: "#dcfce7", color: "#15803d", padding: "0.2rem 0.6rem", borderRadius: 999, fontWeight: 600 }}>
                    PQC Active
                  </span>
                  <strong>Workspace</strong>
                </div>
              </div>

              <div className="glass-grid">
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div className="pqc-vault-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#1e40af" }}>
                        ML-KEM-768 SESSION KEY
                      </span>
                      <Wifi size={16} color="#1d4ed8" />
                    </div>
                    <div style={{ fontFamily: "monospace", fontSize: "0.95rem", fontWeight: 700, letterSpacing: "0.06em" }}>
                      FIPS-203 •••• •••• 256-BIT
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#334155" }}>
                      <span>HKDF-SHA256 + AES-GCM</span>
                      <strong>VERIFIED</strong>
                    </div>
                  </div>

                  <div className="mini-stat-grid">
                    <div className="mini-card">
                      <div style={{ fontSize: "0.72rem", color: "#64748b" }}>Virtual Sensors</div>
                      <div style={{ fontSize: "1.2rem", fontWeight: 800 }}>5 Online</div>
                    </div>
                    <div className="mini-card">
                      <div style={{ fontSize: "0.72rem", color: "#64748b" }}>Attacks Blocked</div>
                      <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#16a34a" }}>100% IDS</div>
                    </div>
                  </div>
                </div>

                <div className="spark-card">
                  <div>
                    <div style={{ fontSize: "0.76rem", color: "#64748b" }}>Boiler Temp (IIOT-TEMP-01)</div>
                    <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0f172a" }}>46.8 °C</div>
                  </div>
                  <svg viewBox="0 0 260 85" style={{ width: "100%", height: "85px" }}>
                    <path
                      d="M 5 60 Q 45 25, 85 52 T 165 30 T 255 42"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="165" cy="30" r="5" fill="#1d4ed8" />
                  </svg>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#64748b" }}>
                    <span>ML-DSA-65 Signed</span>
                    <span style={{ color: "#16a34a", fontWeight: 600 }}>Normal Range</span>
                  </div>
                </div>
              </div>

              <div className="mini-events">
                <div className="mini-event-row">
                  <span style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 600 }}>
                    <CheckCircle2 size={14} color="#16a34a" /> ML-KEM-768 Key Exchange Completed
                  </span>
                  <span style={{ color: "#64748b" }}>1184 B PK • 0.08 ms</span>
                </div>
                <div className="mini-event-row">
                  <span style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 600 }}>
                    <ShieldAlert size={14} color="#ef4444" /> Replay Attack Blocked by IDS
                  </span>
                  <span style={{ color: "#ef4444", fontWeight: 600 }}>Rejected</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Clean 2-Column Capabilities (No Card Grid) */}
        <section id="capabilities" style={{ padding: "4rem 0 2.5rem" }}>
          <div className="split-showcase" style={{ alignItems: "start" }}>
            <div>
              <h2 className="split-title" style={{ fontSize: "1.85rem" }}>
                Built around NIST Post-Quantum standards.
              </h2>
              <p className="split-desc" style={{ fontSize: "0.94rem" }}>
                Every workspace ships with software-simulated industrial sensors, live attack
                testing, and REST API ingestion so you can evaluate or run a full fleet without
                physical hardware.
              </p>
            </div>

            <div style={{ borderTop: "1px solid rgba(15, 23, 42, 0.14)" }}>
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.name}
                  style={{
                    padding: "1rem 0",
                    borderBottom: "1px solid rgba(15, 23, 42, 0.12)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: "1 1 260px" }}>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#0f172a" }}>
                      {cap.name}
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "#475569", marginTop: "0.2rem" }}>
                      {cap.detail}
                    </div>
                  </div>
                  <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#1d4ed8", whiteSpace: "nowrap" }}>
                    {cap.spec}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clean Compact Pricing */}
        <section id="pricing" style={{ padding: "1.5rem 0 3.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a" }}>
              Plans
            </h2>
            <span style={{ fontSize: "0.86rem", color: "#475569" }}>
              Start free with 5 sensors. Switch plans anytime.
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              border: "1px solid rgba(15, 23, 42, 0.12)",
              borderRadius: "14px",
              overflow: "hidden",
              background: "rgba(255, 255, 255, 0.72)",
              backdropFilter: "blur(10px)",
            }}
          >
            {PLANS.map((plan, idx) => (
              <div
                key={plan.id}
                style={{
                  padding: "1.5rem",
                  borderRight: idx < PLANS.length - 1 ? "1px solid rgba(15, 23, 42, 0.1)" : "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1.1rem",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>{plan.name}</span>
                    <span style={{ fontWeight: 800, fontSize: "1.35rem", color: "#0f172a" }}>
                      {plan.price}
                      <span style={{ fontSize: "0.78rem", fontWeight: 500, color: "#64748b" }}>/mo</span>
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", color: "#475569", marginTop: "0.55rem" }}>
                    <Check size={14} color="#2563eb" />
                    <span>{plan.summary}</span>
                  </div>
                </div>

                <button
                  className={plan.id === "pro" ? "btn" : "btn btn-outline"}
                  style={{ width: "100%" }}
                  onClick={() => navigate(`/signup?plan=${plan.id}`)}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="sky-footer">
          <div>
            <strong>QuantumShield</strong> — Post-Quantum Industrial IoT Security
          </div>
          <div>
            NIST FIPS 203 &amp; FIPS 204 • Flask + SQLite + React
          </div>
        </footer>
      </div>
    </div>
  );
}
