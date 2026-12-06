import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Sparkles } from "lucide-react";
import { saasAPI } from "../services/api";

export default function Billing() {
  const [workspace, setWorkspace] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [wsRes, plansRes] = await Promise.all([
        saasAPI.getWorkspace(),
        saasAPI.getPlans(),
      ]);
      setWorkspace(wsRes.data);
      setPlans(plansRes.data.plans || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePlanChange = async (planId) => {
    setSwitching(planId);
    setMessage("");
    try {
      const res = await saasAPI.changePlan(planId);
      setMessage(res.data.message);
      const user = JSON.parse(localStorage.getItem("iiot_user") || "{}");
      user.plan = planId;
      localStorage.setItem("iiot_user", JSON.stringify(user));
      await loadData();
    } finally {
      setSwitching("");
    }
  };

  if (loading) {
    return <div className="card">Loading workspace billing & quotas...</div>;
  }

  const org = workspace?.organization || {};
  const usage = workspace?.usage || {};

  const pct = (used, limit) => Math.min(100, Math.round(((used || 0) / Math.max(limit || 1, 1)) * 100));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div className="page-header">
        <div>
          <h2>Billing & Subscription Plans</h2>
          <p>Manage your organization quota, PQC API call limits, and plan tier</p>
        </div>
        <span className="badge badge-cyan" style={{ fontSize: "0.85rem", padding: "0.4rem 0.8rem" }}>
          <CreditCard size={14} style={{ marginRight: "0.35rem" }} />
          Current Plan: {(org.plan || "starter").toUpperCase()}
        </span>
      </div>

      {message && <div className="banner banner-success">{message}</div>}

      {/* Usage Meters */}
      <div className="grid-3">
        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", fontWeight: 600 }}>
            Provisioned IoT Devices
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, margin: "0.35rem 0" }}>
            {usage.devices_used} / {usage.device_limit}
          </div>
          <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ width: `${pct(usage.devices_used, usage.device_limit)}%`, height: "100%", background: "#2563eb" }} />
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", fontWeight: 600 }}>
            Monthly PQC API Calls
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, margin: "0.35rem 0" }}>
            {(usage.api_calls_used || 0).toLocaleString()} / {(usage.api_call_limit || 0).toLocaleString()}
          </div>
          <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ width: `${pct(usage.api_calls_used, usage.api_call_limit)}%`, height: "100%", background: "#7c3aed" }} />
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", fontWeight: 600 }}>
            Team Seats Used
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, margin: "0.35rem 0" }}>
            {usage.seats_used} / {usage.seat_limit}
          </div>
          <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ width: `${pct(usage.seats_used, usage.seat_limit)}%`, height: "100%", background: "#16a34a" }} />
          </div>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid-3">
        {plans.map((p) => {
          const isCurrent = org.plan === p.id;
          return (
            <div
              key={p.id}
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                border: isCurrent ? "2px solid #2563eb" : "1px solid var(--border-color)",
                background: isCurrent ? "#f8fafc" : "#ffffff",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>{p.name}</h3>
                  {isCurrent && <span className="badge badge-cyan">Active</span>}
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, margin: "0.6rem 0 0.25rem" }}>
                  ${p.price_monthly}
                  <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--text-muted)" }}>/mo</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                  {p.description}
                </p>

                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {p.features.map((feat) => (
                    <li key={feat} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.86rem" }}>
                      <CheckCircle2 size={15} color="#16a34a" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                className={isCurrent ? "btn btn-outline" : "btn"}
                disabled={isCurrent || switching === p.id}
                onClick={() => handlePlanChange(p.id)}
                style={{ width: "100%" }}
              >
                {isCurrent ? (
                  "Current Plan"
                ) : switching === p.id ? (
                  "Updating..."
                ) : (
                  <>
                    <Sparkles size={15} /> Switch to {p.name}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
