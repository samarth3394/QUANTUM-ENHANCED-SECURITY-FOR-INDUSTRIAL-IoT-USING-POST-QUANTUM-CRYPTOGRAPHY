import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  KeyRound,
  LayoutDashboard,
  Lock,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import "../styles/landing.css";

const FAQS = [
  {
    q: "Do I need physical IoT hardware to run QuantumShield Cloud?",
    a: "No. Every workspace includes 100% software-simulated industrial sensors with 1-click presets (Temperature, Pressure, Humidity, Vibration, Gas, Voltage) so you can test, demo, and benchmark immediately.",
  },
  {
    q: "Can I connect real IoT gateways or external Python/Node scripts?",
    a: "Yes. Generate a scoped qsh_live_ API key in your dashboard and stream JSON telemetry directly to POST /api/v1/ingest using the X-API-Key header.",
  },
  {
    q: "Which NIST Post-Quantum algorithms are used?",
    a: "We combine NIST FIPS 203 (ML-KEM-768) with HKDF-SHA256 for quantum-resistant key establishment, AES-256-GCM with unique 96-bit nonces for authenticated encryption, and NIST FIPS 204 (ML-DSA-65) for packet signatures.",
  },
  {
    q: "Can I switch subscription plans or invite team members anytime?",
    a: "Yes. You can switch between Starter, Pro, and Enterprise in Billing & Plans with instant updates to your device, monthly API call, and team seat quotas.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [quickInput, setQuickInput] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const isLoggedIn = Boolean(localStorage.getItem("iiot_token"));

  const handleLaunch = (e) => {
    if (e) e.preventDefault();
    navigate(isLoggedIn ? "/dashboard" : "/signup");
  };

  return (
    <div className="sky-landing" id="home">
      {/* Top Atmospheric Hero + Glass Console Preview */}
      <div className="sky-container">
        <header className="sky-nav">
          <a href="#home" className="sky-brand">
            <ShieldCheck size={22} />
            <span>QUANTUM SHIELD</span>
          </a>

          <nav className="sky-links">
            <a href="#features" className="sky-link">Architecture</a>
            <a href="#how-it-works" className="sky-link">Workflow</a>
            <a href="#pricing" className="sky-link">Pricing</a>
            <a href="#faq" className="sky-link">FAQ</a>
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
              {isLoggedIn ? "Open Dashboard" : "Start Free"}
            </button>
          </div>
        </header>

        <section className="sky-hero">
          <h1 className="sky-hero-title">
            Your Sensors. Your Keys.
            <br />
            Quantum Security is here.
          </h1>
          <p className="sky-hero-sub">
            Post-Quantum Cryptography SaaS for Industrial IoT. Provision virtual or edge
            fleets, establish ML-KEM-768 keys, and block tampering in real time.
          </p>

          <form className="sky-pill-form" onSubmit={handleLaunch}>
            <input
              className="sky-pill-input"
              type="text"
              placeholder="work@yourcompany.com"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
            />
            <button type="submit" className="sky-pill-cta">
              {isLoggedIn ? "Open Console" : "Start Free Trial"}
            </button>
          </form>
        </section>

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
                  <strong>Pro Workspace</strong>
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
                      <div style={{ fontSize: "1.2rem", fontWeight: 800 }}>5 / 50 Active</div>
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
      </div>

      {/* Standards & Trust Strip */}
      <div className="standards-bar">
        <div className="sky-container standards-grid">
          <div className="standard-item">
            <strong>NIST FIPS 203</strong>
            <span>ML-KEM-768 Key Encapsulation</span>
          </div>
          <div className="standard-item">
            <strong>NIST FIPS 204</strong>
            <span>ML-DSA-65 Digital Signatures</span>
          </div>
          <div className="standard-item">
            <strong>AES-256-GCM</strong>
            <span>Authenticated Telemetry Encryption</span>
          </div>
          <div className="standard-item">
            <strong>HKDF-SHA256</strong>
            <span>Session Key Derivation</span>
          </div>
          <div className="standard-item">
            <strong>100% Software Fleet</strong>
            <span>Zero Physical Hardware Needed</span>
          </div>
        </div>
      </div>

      {/* Asymmetric Showcase 1: Cryptography Pipeline */}
      <section id="features" className="editorial-band">
        <div className="sky-container split-showcase">
          <div>
            <span className="eyebrow">POST-QUANTUM CRYPTOGRAPHY</span>
            <h2 className="split-title">
              Built to defeat "Harvest Now, Decrypt Later" attacks.
            </h2>
            <p className="split-desc">
              Industrial sensors stay deployed for decades. QuantumShield replaces vulnerable
              RSA/ECDH handshakes with NIST-standardized lattice cryptography, ensuring today's
              telemetry stays confidential even in a post-quantum era.
            </p>
            <ul className="split-bullets">
              <li>
                <CheckCircle2 size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: "2px" }} />
                <span><strong>ML-KEM-768 + HKDF-SHA256:</strong> Derives 256-bit session keys without private keys ever leaving the server.</span>
              </li>
              <li>
                <CheckCircle2 size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: "2px" }} />
                <span><strong>AES-256-GCM with 96-bit Nonce:</strong> Every sensor reading gets a unique nonce and authentication tag check.</span>
              </li>
              <li>
                <CheckCircle2 size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: "2px" }} />
                <span><strong>ML-DSA-65 Signatures:</strong> Instantly rejects tampered payloads, rogue devices, and replay attempts.</span>
              </li>
            </ul>
          </div>

          <div className="terminal-panel">
            <div className="terminal-header">
              <span>POST /api/v1/ingest — PQC Pipeline Trace</span>
              <span style={{ color: "#4ade80" }}>202 ACCEPTED</span>
            </div>
            <pre className="terminal-body">{`{
  "device_id": "IIOT-CNC-TEMP-06",
  "telemetry": { "sensor": "Temperature", "value": 46.8, "unit": "°C" },
  "crypto_pipeline": {
    "kem": "ML-KEM-768 (NIST FIPS 203)",
    "kdf": "HKDF-SHA256 (256-bit)",
    "cipher": "AES-256-GCM",
    "nonce": "9f8c2a1b44e091d3a7f2b104",
    "signature": "ML-DSA-65 (VERIFIED)"
  },
  "ids_status": "CLEAN • 0.08 ms"
}`}</pre>
          </div>
        </div>
      </section>

      {/* Asymmetric Showcase 2: Software Fleet & IDS */}
      <section className="editorial-band editorial-band-alt">
        <div className="sky-container split-showcase">
          <div className="terminal-panel" style={{ background: "#ffffff", color: "#0f172a", border: "1px solid #e2e8f0" }}>
            <div className="terminal-header" style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#475569" }}>
              <span>Live Intrusion Detection & Virtual Fleet</span>
              <span style={{ color: "#2563eb", fontWeight: 700 }}>SIMULATOR ONLINE</span>
            </div>
            <div style={{ padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.84rem" }}>
              {[
                { id: "IIOT-TEMP-01", label: "Boiler Temperature Sensor", val: "46.8 °C", state: "VERIFIED", color: "#16a34a" },
                { id: "IIOT-PRES-02", label: "Hydraulic Pressure Sensor", val: "5.2 bar", state: "VERIFIED", color: "#16a34a" },
                { id: "IIOT-VIBR-04", label: "Turbine Vibration Sensor", val: "2.1 mm/s", state: "VERIFIED", color: "#16a34a" },
                { id: "ROGUE-NODE-99", label: "Unauthorized Spoof Attempt", val: "BLOCKED", state: "IDS ALERT", color: "#dc2626" },
              ].map((row) => (
                <div
                  key={row.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: "0.65rem",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontFamily: "monospace", fontSize: "0.8rem" }}>{row.id}</div>
                    <div style={{ color: "#64748b", fontSize: "0.78rem" }}>{row.label}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700 }}>{row.val}</div>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: row.color }}>{row.state}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow">100% SOFTWARE-SIMULATED & API-READY</span>
            <h2 className="split-title">
              Simulate entire industrial plants without buying a single sensor.
            </h2>
            <p className="split-desc">
              Provision virtual temperature, pressure, humidity, vibration, gas, and voltage
              sensors in one click—or connect real edge gateways with scoped API keys. Benchmark
              RSA-2048 vs ML-KEM-768 and simulate replay or tampering attacks live.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {["Smart Manufacturing", "Energy & Smart Grids", "Pharma Cold-Chain", "Gas Leak Safety"].map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    padding: "0.35rem 0.85rem",
                    borderRadius: "999px",
                    border: "1px solid #cbd5e1",
                    color: "#334155",
                    background: "#ffffff",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Rail (No Cards) */}
      <section id="how-it-works" className="editorial-band">
        <div className="sky-container">
          <div style={{ maxWidth: "560px" }}>
            <span className="eyebrow">HOW IT WORKS</span>
            <h2 className="split-title">From zero to quantum-safe telemetry in minutes.</h2>
          </div>

          <div className="step-rail">
            <div className="step-item">
              <div className="step-num">STEP 01</div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.45rem" }}>
                Create Workspace & Provision Sensors
              </h3>
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.6 }}>
                Sign up for a multi-tenant organization and add 1-click virtual software sensors
                or generate a <code style={{ fontSize: "0.82rem" }}>qsh_live_</code> API key for edge devices.
              </p>
            </div>
            <div className="step-item">
              <div className="step-num">STEP 02</div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.45rem" }}>
                Establish Post-Quantum Sessions
              </h3>
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.6 }}>
                Run ML-KEM-768 key encapsulation, encrypt payloads with AES-256-GCM, and verify
                every packet using ML-DSA-65 digital signatures.
              </p>
            </div>
            <div className="step-item">
              <div className="step-num">STEP 03</div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.45rem" }}>
                Monitor IDS, Quotas & Team Access
              </h3>
              <p style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.6 }}>
                Track monthly API calls, enforce device limits, invite analysts with RBAC roles,
                and inspect real-time intrusion alerts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="editorial-band editorial-band-alt">
        <div className="sky-container">
          <div style={{ textAlign: "center", maxWidth: "540px", margin: "0 auto 2.5rem" }}>
            <span className="eyebrow">PRICING</span>
            <h2 className="split-title">Predictable plans for every fleet size.</h2>
            <p className="split-desc" style={{ marginBottom: 0 }}>
              Start free with 5 virtual or physical sensors. Upgrade as your deployment scales.
            </p>
          </div>

          <div className="pricing-grid">
            {[
              {
                id: "starter",
                name: "Starter",
                price: "$0",
                desc: "For pilots, students, and small testbeds.",
                perks: ["Up to 5 IoT devices", "10,000 PQC API calls / mo", "ML-KEM-768 + AES-256-GCM", "2 team seats"],
                cta: "Start Free",
              },
              {
                id: "pro",
                name: "Pro",
                price: "$49",
                desc: "For engineering teams running production fleets.",
                perks: ["Up to 50 IoT devices", "250,000 PQC API calls / mo", "ML-DSA-65 + Live IDS", "10 team seats & API Keys"],
                cta: "Start Pro Trial",
                featured: true,
              },
              {
                id: "enterprise",
                name: "Enterprise",
                price: "$199",
                desc: "For critical infrastructure and large OT plants.",
                perks: ["Up to 1,000 IoT devices", "5,000,000 PQC API calls / mo", "Unlimited API Keys & RBAC", "Priority SLA & Audit Logs"],
                cta: "Get Enterprise",
              },
            ].map((tier) => (
              <div
                key={tier.id}
                className={`pricing-col${tier.featured ? " pricing-col-pro" : ""}`}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 700, fontSize: "1.05rem" }}>{tier.name}</span>
                    {tier.featured && (
                      <span style={{ fontSize: "0.72rem", fontWeight: 700, background: "#2563eb", color: "#fff", padding: "0.2rem 0.6rem", borderRadius: 999 }}>
                        MOST POPULAR
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "2.4rem", fontWeight: 800, margin: "0.75rem 0 0.35rem", letterSpacing: "-0.03em" }}>
                    {tier.price}
                    <span style={{ fontSize: "0.9rem", fontWeight: 500, opacity: 0.7 }}>/mo</span>
                  </div>
                  <p style={{ fontSize: "0.86rem", opacity: 0.8, marginBottom: "1.5rem" }}>{tier.desc}</p>
                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.75rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {tier.perks.map((p) => (
                      <li key={p} style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.86rem" }}>
                        <CheckCircle2 size={15} color={tier.featured ? "#60a5fa" : "#16a34a"} /> {p}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  className="btn"
                  style={{
                    width: "100%",
                    background: tier.featured ? "#2563eb" : "#0f172a",
                    color: "#ffffff",
                  }}
                  onClick={() => navigate(`/signup?plan=${tier.id}`)}
                >
                  {tier.cta} <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hairline Accordion FAQ */}
      <section id="faq" className="editorial-band">
        <div className="sky-container">
          <div style={{ textAlign: "center", marginBottom: "2.25rem" }}>
            <span className="eyebrow">FAQ</span>
            <h2 className="split-title">Common questions</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div className="faq-row" key={item.q}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <Minus size={18} color="#2563eb" /> : <Plus size={18} color="#64748b" />}
                  </button>
                  {isOpen && <div className="faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark Architectural CTA + Structured Footer */}
      <section className="editorial-band-dark">
        <div className="sky-container" style={{ textAlign: "center", maxWidth: "680px" }}>
          <span className="eyebrow" style={{ color: "#60a5fa" }}>GET STARTED</span>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, letterSpacing: "-0.025em", marginBottom: "0.75rem" }}>
            Secure your Industrial IoT fleet for the post-quantum era.
          </h2>
          <p style={{ fontSize: "0.96rem", color: "#94a3b8", marginBottom: "1.75rem", lineHeight: 1.6 }}>
            Launch your multi-tenant workspace in seconds with 1-click software sensors and full NIST PQC protection.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.85rem", flexWrap: "wrap" }}>
            <button
              className="btn"
              style={{ padding: "0.75rem 1.6rem", fontSize: "0.92rem", background: "#2563eb" }}
              onClick={() => navigate(isLoggedIn ? "/dashboard" : "/signup")}
            >
              {isLoggedIn ? "Open Dashboard" : "Create Free Workspace"} <ArrowRight size={16} />
            </button>
            <button
              className="btn btn-outline"
              style={{ padding: "0.75rem 1.4rem", fontSize: "0.92rem", borderColor: "#334155", color: "#e2e8f0" }}
              onClick={() => navigate("/login")}
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      <footer style={{ background: "#070b14", color: "#94a3b8", padding: "2rem 0", borderTop: "1px solid #1e293b" }}>
        <div className="sky-container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", fontSize: "0.82rem" }}>
          <div>
            <strong style={{ color: "#f8fafc" }}>QuantumShield Cloud</strong> — NIST FIPS 203 &amp; FIPS 204 Post-Quantum IoT SaaS
          </div>
          <div>
            Multi-Tenant PQC Security Platform • Flask + SQLite + React.js
          </div>
        </div>
      </footer>
    </div>
  );
}
