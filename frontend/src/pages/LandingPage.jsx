import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Droplets,
  Factory,
  Gauge,
  Home,
  Lock,
  MonitorCheck,
  Play,
  Rocket,
  Shield,
  ShieldCheck,
  Thermometer,
  User,
  Wifi,
} from "lucide-react";
import "../styles/landing.css";

const FEATURES = [
  {
    title: "Post-Quantum Cryptography",
    sub: "ML-KEM & ML-DSA",
    icon: Shield,
    bg: "#dbeafe",
    color: "#2563eb",
  },
  {
    title: "Industrial IoT Simulation",
    sub: "Real-time Sensor Data",
    icon: Cpu,
    bg: "#dcfce7",
    color: "#16a34a",
  },
  {
    title: "End-to-End Encryption",
    sub: "AES-256-GCM",
    icon: Lock,
    bg: "#f3e8ff",
    color: "#9333ea",
  },
  {
    title: "Threat Detection",
    sub: "Block & Alert Attacks",
    icon: ShieldCheck,
    bg: "#dcfce7",
    color: "#16a34a",
  },
  {
    title: "Smart Dashboard",
    sub: "Monitor & Analyze",
    icon: BarChart3,
    bg: "#ffedd5",
    color: "#ea580c",
  },
];

const WORKFLOW = [
  { num: "1. Simulate", sub: "Industrial Sensors", icon: Factory, bg: "#dbeafe", color: "#2563eb" },
  { num: "2. Establish PQC", sub: "Secure Key", icon: ShieldCheck, bg: "#dcfce7", color: "#16a34a" },
  { num: "3. Encrypt & Sign", sub: "Sensor Data", icon: Lock, bg: "#f3e8ff", color: "#9333ea" },
  { num: "4. Monitor & Detect", sub: "Security Threats", icon: MonitorCheck, bg: "#dcfce7", color: "#16a34a" },
  { num: "5. Ensure Safe", sub: "Communication", icon: CheckCircle2, bg: "#ffedd5", color: "#ea580c" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("iiot_token"));

  const goPrimary = () => {
    navigate(isLoggedIn ? "/dashboard" : "/login");
  };

  return (
    <div className="landing-root" id="home">
      <div className="landing-container">
        {/* Top Navbar */}
        <header className="landing-nav">
          <a href="#home" className="landing-brand">
            <div className="landing-brand-icon">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="landing-brand-title">Quantum IoT Shield</div>
              <div className="landing-brand-sub">— Secure • Monitor • Protect —</div>
            </div>
          </a>

          <nav className="landing-links">
            <a href="#home" className="landing-link active">
              <Home size={15} /> Home
            </a>
            <a href="#features" className="landing-link">Features</a>
            <a href="#how-it-works" className="landing-link">About</a>
            <a href="#technology" className="landing-link">Technology</a>
            <a href="#contact" className="landing-link">Contact</a>
          </nav>

          <button className="landing-login-btn" onClick={goPrimary}>
            <User size={16} />
            {isLoggedIn ? "Dashboard" : "Login"}
          </button>
        </header>

        {/* Hero Section */}
        <section className="landing-hero">
          <div>
            <div className="hero-pill">
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a" }} />
              Next-Gen Security for Smart Industry
            </div>
            <h1 className="hero-title">
              Quantum Enhanced Security for Industrial IoT
            </h1>
            <p className="hero-subtitle">
              Leveraging Post-Quantum Cryptography to protect industrial systems in the era of
              quantum computing.
            </p>
            <div className="hero-actions">
              <button className="btn-primary-pill" onClick={goPrimary}>
                <Rocket size={17} /> Get Started <ArrowRight size={16} />
              </button>
              <a href="#how-it-works" className="btn-outline-pill" style={{ textDecoration: "none" }}>
                <Play size={16} /> Watch Demo
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="shield-center">
              <Wifi size={34} color="#3b82f6" style={{ marginBottom: "0.4rem" }} />
              <div className="shield-ring" />
              <div className="shield-ring-2" />
              <div className="shield-glow">
                <Lock size={52} />
              </div>
            </div>

            <div className="sensor-float-card" style={{ top: "14%", left: "4%" }}>
              <Thermometer size={22} color="#2563eb" />
              <div>
                <div className="sensor-float-label">Temp</div>
                <div className="sensor-float-value">78°C</div>
              </div>
            </div>

            <div className="sensor-float-card" style={{ bottom: "16%", left: "0%" }}>
              <Gauge size={22} color="#1d4ed8" />
              <div>
                <div className="sensor-float-label">Pressure</div>
                <div className="sensor-float-value">2.8 bar</div>
              </div>
            </div>

            <div className="sensor-float-card" style={{ top: "16%", right: "2%" }}>
              <Droplets size={22} color="#0284c7" />
              <div>
                <div className="sensor-float-label">Humidity</div>
                <div className="sensor-float-value">65%</div>
              </div>
            </div>

            <div className="sensor-float-card" style={{ bottom: "14%", right: "0%" }}>
              <Activity size={22} color="#2563eb" />
              <div>
                <div className="sensor-float-label">Vibration</div>
                <div className="sensor-float-value">0.45 g</div>
              </div>
            </div>
          </div>
        </section>

        {/* 5 Feature Cards */}
        <section id="features" className="features-row">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon-box" style={{ background: f.bg, color: f.color }}>
                  <Icon size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "#0f172a" }}>
                    {f.title}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.15rem" }}>
                    {f.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="how-section">
          <div>
            <div style={{ width: 32, height: 3, background: "#2563eb", borderRadius: 2, marginBottom: "0.75rem" }} />
            <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>
              How It Works?
            </h2>
            <p style={{ fontSize: "0.92rem", color: "#475569", marginBottom: "1.15rem" }}>
              A secure and intelligent workflow for industrial IoT systems.
            </p>
            <button
              className="btn-outline-pill"
              style={{ padding: "0.55rem 1.15rem", fontSize: "0.86rem" }}
              onClick={goPrimary}
            >
              Learn More <ArrowRight size={15} />
            </button>
          </div>

          <div className="workflow-steps">
            {WORKFLOW.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.num} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                  <div className="workflow-step">
                    <div className="workflow-circle" style={{ background: step.bg, color: step.color }}>
                      <Icon size={24} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.84rem", color: "#0f172a" }}>
                      {step.num}
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "#64748b" }}>{step.sub}</div>
                  </div>
                  {idx < WORKFLOW.length - 1 && (
                    <ArrowRight size={18} color="#94a3b8" style={{ flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="cta-banner">
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "#dcfce7",
                color: "#16a34a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <strong style={{ fontSize: "1.02rem", color: "#0f172a" }}>
              Building a Quantum-Safe Future for Industrial Automation
            </strong>
          </div>
          <button className="btn-primary-pill" onClick={goPrimary}>
            Explore Dashboard <ArrowRight size={16} />
          </button>
        </section>

        {/* Technology & Contact Footer */}
        <footer className="landing-footer" id="technology">
          <div>
            <strong style={{ color: "#0f172a" }}>Post-Quantum Standards</strong>
            <p style={{ marginTop: "0.35rem" }}>
              NIST FIPS 203 (ML-KEM-768), NIST FIPS 204 (ML-DSA-65), HKDF-SHA256, and AES-256-GCM.
            </p>
          </div>
          <div>
            <strong style={{ color: "#0f172a" }}>Software Stack</strong>
            <p style={{ marginTop: "0.35rem" }}>
              Python Flask REST API, SQLite Audit Database, React.js, Vite, Axios, and Recharts.
            </p>
          </div>
          <div id="contact">
            <strong style={{ color: "#0f172a" }}>Academic Project</strong>
            <p style={{ marginTop: "0.35rem" }}>
              Final Year Engineering Project — Quantum-Enhanced Security for Industrial IoT.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
