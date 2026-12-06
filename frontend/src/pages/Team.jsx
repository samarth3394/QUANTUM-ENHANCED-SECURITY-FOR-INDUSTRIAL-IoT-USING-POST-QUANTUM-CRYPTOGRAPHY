import { useEffect, useState } from "react";
import { Trash2, UserPlus, Users } from "lucide-react";
import { saasAPI } from "../services/api";

export default function Team() {
  const [members, setMembers] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("analyst");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadTeam = async () => {
    try {
      const res = await saasAPI.getTeam();
      setMembers(res.data.members || []);
    } catch {
      setError("Failed to load team members.");
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await saasAPI.inviteMember({
        full_name: fullName,
        email,
        username: email,
        role,
      });
      setMessage(res.data.message);
      setFullName("");
      setEmail("");
      await loadTeam();
    } catch (err) {
      setError(err.response?.data?.error || "Could not invite team member.");
    }
  };

  const handleRemove = async (id) => {
    setError("");
    try {
      await saasAPI.removeMember(id);
      await loadTeam();
    } catch (err) {
      setError(err.response?.data?.error || "Could not remove member.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div className="page-header">
        <div>
          <h2>Team & Access Control</h2>
          <p>Invite engineers and security analysts to your QuantumShield organization</p>
        </div>
        <span className="badge badge-cyan">
          <Users size={14} style={{ marginRight: "0.35rem" }} />
          {members.length} Active Members
        </span>
      </div>

      {message && <div className="banner banner-success">{message}</div>}
      {error && <div className="banner banner-error">{error}</div>}

      <div className="card">
        <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>Add Team Member</h3>
        <form onSubmit={handleInvite} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: "180px" }}
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            type="email"
            className="input"
            style={{ flex: 1, minWidth: "220px" }}
            placeholder="Work Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <select className="input" style={{ width: "160px" }} value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="admin">Admin</option>
            <option value="analyst">Analyst</option>
            <option value="viewer">Viewer</option>
          </select>
          <button className="btn" type="submit">
            <UserPlus size={16} /> Add Member
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>Organization Directory</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username / Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>{m.full_name || m.username}</td>
                  <td>{m.email || m.username}</td>
                  <td>
                    <span className="badge badge-cyan">{m.role.toUpperCase()}</span>
                  </td>
                  <td>{new Date(m.created_at).toLocaleDateString()}</td>
                  <td>
                    {m.role !== "owner" && (
                      <button className="btn btn-outline" onClick={() => handleRemove(m.id)}>
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
