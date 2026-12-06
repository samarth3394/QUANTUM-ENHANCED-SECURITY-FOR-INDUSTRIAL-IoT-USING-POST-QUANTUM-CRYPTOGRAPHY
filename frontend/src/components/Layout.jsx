import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Cpu,
  CreditCard,
  FileWarning,
  Key,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  PenTool,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { authAPI } from "../services/api";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/devices", label: "IoT Devices", icon: Cpu },
  { to: "/sensors", label: "Sensor Monitoring", icon: Activity },
  { to: "/pqc", label: "PQC Key Management", icon: KeyRound },
  { to: "/encryption", label: "AES-256-GCM", icon: Lock },
  { to: "/signature", label: "ML-DSA Signatures", icon: PenTool },
  { to: "/attacks", label: "Attack Simulation", icon: ShieldAlert },
  { to: "/logs", label: "Security Logs", icon: FileWarning },
  { to: "/performance", label: "Performance", icon: BarChart3 },
  { to: "/api-keys", label: "API Keys & SDK", icon: Key },
  { to: "/team", label: "Team & Access", icon: Users },
  { to: "/billing", label: "Billing & Plans", icon: CreditCard },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("iiot_user") || '{"username":"admin"}');

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear local session even if token already expired
    } finally {
      localStorage.removeItem("iiot_token");
      localStorage.removeItem("iiot_user");
      navigate("/");
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <ShieldCheck size={28} color="#2563eb" />
          <div>
            <h1>Quantum Shield</h1>
            <span>PQC Security Suite</span>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            borderTop: "1px solid var(--border-color)",
            paddingTop: "0.9rem",
            marginTop: "0.75rem",
            fontSize: "0.75rem",
            color: "var(--text-muted)",
          }}
        >
          NIST FIPS 203 (ML-KEM-768)
          <br />
          NIST FIPS 204 (ML-DSA-65)
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", fontSize: "0.88rem", color: "var(--text-secondary)" }}>
            <strong>{user.org_name || "QuantumShield Cloud"}</strong>
            <span className="badge badge-cyan">{(user.plan || "pro").toUpperCase()}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span className="badge badge-cyan">{user.username}</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
