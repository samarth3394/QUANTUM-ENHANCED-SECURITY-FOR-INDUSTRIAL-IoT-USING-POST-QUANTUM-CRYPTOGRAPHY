import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  KeyRound,
  LayoutDashboard,
  Lock,
  PenTool,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import "../styles/landing.css";

const FEATURES = [
  {
    title: "ML-KEM-768 Key Exchange",
    desc: "NIST FIPS 203 quantum-safe key encapsulation + HKDF-SHA256.",
    icon: KeyRound,
    color: "#2563eb",
  },
  {
    title: "AES-256-GCM Encryption",
    desc: "Unique 96-bit nonce per reading with authentication tag checks.",
    icon: Lock,
    color: "#7c3aed",
  },
  {
    title: "ML-DSA-65 Signatures",
    desc: "NIST FIPS 204 post-quantum signing to block tampered packets.",
    icon: PenTool,
    color: "#0284c7",
  },
  {
    title: "Virtual IIoT & IDS",
    desc: "5 simulated sensors with replay, rogue-device, and anomaly detection.",
    icon: ShieldAlert,
    color: "#16a34a",
  },
  {
    title: "PQC Benchmarks",
    desc: "Live RSA-2048 vs ML-KEM-768 and ML-DSA-65 performance charts.",
    icon: BarChart3,
    color: "#ea580c",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [quickInput, setQuickInput] = useState("");
  const isLoggedIn = Boolean(localStorage.getItem("iiot_token"));

  const handleLaunch = (e) => {
    if (e) e.preventDefault();
    navigate(isLoggedIn ? "/dashboard" : "/login");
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
            <a href="#home" className="sky-link active">Home</a>
            <a href="#features" className="sky-link">Features</a>
            <a href="#preview" className="sky-link">Dashboard</a>
            <a href="#architecture" className="sky-link">Architecture</a>
            <a href="#contact" className="sky-link">Contact</a>
          </nav>

          <button className="sky-nav-btn" onClick={handleLaunch}>
            {isLoggedIn ? "Open Dashboard" : "Sign In"}
          </button>
        </header>

        {/* Centered Atmospheric Hero */}
        <section className="sky-hero">
          <h1 className="sky-hero-title">
            Your Sensors. Your Keys.
            <br />
            Quantum Security is here.
          </h1>
          <p className="sky-hero-sub">
            Built on NIST-standardized Post-Quantum Cryptography, we ensure your
            industrial IoT telemetry is always protected.
          </p>

          <form className="sky-pill-form" onSubmit={handleLaunch}>
            <input
              className="sky-pill-input"
              type="text"
              placeholder="admin@quantum-iiot.local"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
            />
            <button type="submit" className="sky-pill-cta">
              {isLoggedIn ? "Open Console" : "Launch Console"}
            </button>
          </form>
        </section>

        {/* Centered Frosted-Glass Dashboard Preview */}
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
                  <strong>admin</strong>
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
                      <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a" }}>5 Online</div>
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

        {/* Features Section */}
        <section id="features" className="sky-section">
          <h2 className="sky-section-title">Post-Quantum Security Capabilities</h2>
          <p className="sky-section-sub">
            End-to-end software simulation protecting Industrial IoT without physical hardware
          </p>
          <div className="sky-features">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div className="sky-feature-card" key={f.title}>
                  <Icon size={22} color={f.color} style={{ marginBottom: "0.65rem" }} />
                  <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.3rem" }}>
                    {f.title}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.5 }}>
                    {f.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="sky-footer" id="architecture">
          <div>
            <strong>Quantum-Enhanced Industrial IoT Security</strong> — NIST FIPS 203 &amp; FIPS 204
          </div>
          <div id="contact">
            Final Year Engineering Project • Flask + SQLite + React.js
          </div>
        </footer>
      </div>
    </div>
  );
}
