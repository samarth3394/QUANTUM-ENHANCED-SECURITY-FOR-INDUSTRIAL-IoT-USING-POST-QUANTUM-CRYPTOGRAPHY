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
            <a href="#how-it-works" className="sky-link">How It Works</a>
            <a href="#preview" className="sky-link">Platform</a>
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
              placeholder="work@yourcompany.com"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
            />
            <button type="submit" className="sky-pill-cta">
              {isLoggedIn ? "Open Console" : "Start Free Trial"}
            </button>
          </form>

          {/* SaaS Trust Metrics Strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "0.9rem",
              marginTop: "2rem",
              maxWidth: "820px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            {[
              { value: "FIPS 203 & 204", label: "NIST PQC Standards" },
              { value: "< 0.2 ms", label: "ML-KEM-768 Handshake" },
              { value: "100% Cloud", label: "Zero Hardware Required" },
              { value: "AES-256-GCM", label: "Authenticated Telemetry" },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: "rgba(255, 255, 255, 0.18)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  borderRadius: "14px",
                  padding: "0.75rem 1rem",
                  color: "#ffffff",
                }}
              >
                <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>{stat.value}</div>
                <div style={{ fontSize: "0.76rem", opacity: 0.9 }}>{stat.label}</div>
              </div>
            ))}
          </div>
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

        {/* How It Works */}
        <section id="how-it-works" className="sky-section">
          <h2 className="sky-section-title">Deploy Quantum-Safe IoT in 3 Steps</h2>
          <p className="sky-section-sub">
            From zero setup to encrypted, signed industrial telemetry in under two minutes
          </p>
          <div className="sky-features" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
            {[
              {
                step: "01",
                title: "Provision Virtual or Edge Sensors",
                desc: "Use 1-click software-simulated sensors or connect physical gateways with a scoped qsh_live_ API key.",
              },
              {
                step: "02",
                title: "Quantum-Safe Key Exchange & Signing",
                desc: "Every session establishes keys via ML-KEM-768 + HKDF-SHA256 and signs packets using ML-DSA-65.",
              },
              {
                step: "03",
                title: "Live IDS & Quota Monitoring",
                desc: "Automatically block replay attacks, tampered payloads, and rogue devices while tracking fleet quotas.",
              },
            ].map((item) => (
              <div className="sky-feature-card" key={item.step}>
                <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#2563eb", marginBottom: "0.4rem" }}>
                  STEP {item.step}
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.98rem", marginBottom: "0.35rem" }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.55 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Industry Use Cases */}
        <section className="sky-section">
          <h2 className="sky-section-title">Built for Critical Industrial Fleets</h2>
          <p className="sky-section-sub">
            Protect long-lifecycle OT/IIoT deployments against "Harvest Now, Decrypt Later" quantum threats
          </p>
          <div className="sky-features" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {[
              { title: "Smart Manufacturing", desc: "Secure CNC thermal, hydraulic pressure, and turbine vibration telemetry." },
              { title: "Energy & Smart Grids", desc: "Authenticate substation voltage monitors and remote grid controllers." },
              { title: "Pharma Cold-Chain", desc: "Guarantee tamper-proof cleanroom humidity and storage logs." },
              { title: "Hazardous Gas Monitoring", desc: "Instant anomaly alerts and verified sensor integrity for safety systems." },
            ].map((uc) => (
              <div className="sky-feature-card" key={uc.title}>
                <div style={{ fontWeight: 700, fontSize: "0.94rem", marginBottom: "0.3rem" }}>{uc.title}</div>
                <div style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.5 }}>{uc.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="sky-section">
          <h2 className="sky-section-title">Simple, Transparent SaaS Pricing</h2>
          <p className="sky-section-sub">
            Start free with 5 IoT devices and scale to enterprise post-quantum fleets
          </p>
          <div className="sky-features" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {[
              {
                id: "starter",
                name: "Starter",
                price: "$0",
                desc: "For pilots & small device fleets",
                perks: ["5 IoT devices", "10,000 PQC calls/mo", "ML-KEM-768 + AES-256-GCM", "2 team seats"],
                cta: "Start Free",
              },
              {
                id: "pro",
                name: "Pro",
                price: "$49",
                desc: "For production industrial teams",
                perks: ["50 IoT devices", "250,000 PQC calls/mo", "ML-DSA-65 + Live IDS", "10 team seats & API Keys"],
                cta: "Start Pro Trial",
                featured: true,
              },
              {
                id: "enterprise",
                name: "Enterprise",
                price: "$199",
                desc: "For critical infrastructure fleets",
                perks: ["1,000 IoT devices", "5M PQC calls/mo", "Unlimited API Keys & RBAC", "Priority SLA & Audit Logs"],
                cta: "Get Enterprise",
              },
            ].map((tier) => (
              <div
                className="sky-feature-card"
                key={tier.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: tier.featured ? "2px solid #2563eb" : undefined,
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>{tier.name}</div>
                  <div style={{ fontSize: "1.9rem", fontWeight: 800, margin: "0.4rem 0 0.2rem", color: "#0f172a" }}>
                    {tier.price}<span style={{ fontSize: "0.85rem", fontWeight: 500, color: "#64748b" }}>/mo</span>
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#475569", marginBottom: "0.85rem" }}>{tier.desc}</div>
                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.1rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {tier.perks.map((p) => (
                      <li key={p} style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem", color: "#334155" }}>
                        <CheckCircle2 size={14} color="#16a34a" /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className="btn"
                  style={{ width: "100%" }}
                  onClick={() => navigate(`/signup?plan=${tier.id}`)}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="sky-section">
          <h2 className="sky-section-title">Frequently Asked Questions</h2>
          <p className="sky-section-sub">
            Everything you need to know about QuantumShield Cloud
          </p>
          <div className="sky-features" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            {[
              {
                q: "Do I need physical IoT hardware to use this?",
                a: "No. QuantumShield Cloud includes 100% software-simulated industrial sensors with 1-click presets so you can test, demo, and benchmark immediately.",
              },
              {
                q: "Can I connect real IoT devices or Python/Node scripts?",
                a: "Yes. Generate an API key in the dashboard and send JSON telemetry to POST /api/v1/ingest using the X-API-Key header.",
              },
              {
                q: "Which Post-Quantum algorithms are used?",
                a: "We use NIST FIPS 203 (ML-KEM-768) for key encapsulation, HKDF-SHA256 + AES-256-GCM for encryption, and NIST FIPS 204 (ML-DSA-65) for signatures.",
              },
              {
                q: "Can I upgrade or switch plans anytime?",
                a: "Yes. Switch between Starter, Pro, and Enterprise in Billing & Plans with instant device, API call, and team seat quota updates.",
              },
            ].map((item) => (
              <div className="sky-feature-card" key={item.q}>
                <div style={{ fontWeight: 700, fontSize: "0.94rem", marginBottom: "0.35rem", color: "#0f172a" }}>
                  {item.q}
                </div>
                <div style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.55 }}>{item.a}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="sky-section" style={{ textAlign: "center" }}>
          <div
            className="sky-feature-card"
            style={{
              padding: "2.25rem 1.5rem",
              background: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
              color: "#ffffff",
            }}
          >
            <h2 style={{ fontSize: "1.65rem", fontWeight: 800, marginBottom: "0.5rem" }}>
              Ready to secure your IoT fleet against quantum threats?
            </h2>
            <p style={{ fontSize: "0.92rem", opacity: 0.92, maxWidth: "560px", margin: "0 auto 1.25rem" }}>
              Launch your free multi-tenant workspace in seconds — no credit card or physical hardware required.
            </p>
            <button
              className="sky-nav-btn"
              style={{ padding: "0.7rem 1.75rem", fontSize: "0.92rem" }}
              onClick={() => navigate(isLoggedIn ? "/dashboard" : "/signup")}
            >
              {isLoggedIn ? "Go to Dashboard" : "Create Free Workspace"}
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="sky-footer" id="architecture">
          <div>
            <strong>QuantumShield Cloud</strong> — NIST FIPS 203 &amp; FIPS 204 Post-Quantum IoT SaaS
          </div>
          <div id="contact">
            Multi-Tenant PQC Security Platform • Flask + SQLite + React.js
          </div>
        </footer>
      </div>
    </div>
  );
}
