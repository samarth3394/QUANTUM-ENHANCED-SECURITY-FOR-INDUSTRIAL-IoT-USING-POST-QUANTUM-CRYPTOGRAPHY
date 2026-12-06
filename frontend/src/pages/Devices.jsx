import { useEffect, useState } from "react";
import { Cpu, Power } from "lucide-react";
import VirtualFactoryView from "../components/VirtualFactoryView";
import { iotAPI } from "../services/api";

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const fetchDevices = async () => {
    try {
      const [devRes, senRes, statRes] = await Promise.all([
        iotAPI.getDevices(),
        iotAPI.getSensors(15),
        iotAPI.getSimulationStatus(),
      ]);
      setDevices(devRes.data.devices || []);
      setReadings(senRes.data.readings || []);
      setRunning(Boolean(statRes.data.status?.running));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleToggle = async (deviceId) => {
    const res = await iotAPI.toggleDevice(deviceId);
    setMsg(`Device ${deviceId} is now ${res.data.device.status}.`);
    fetchDevices();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Virtual Industrial IoT Devices</h1>
          <p className="page-subtitle">
            Software-simulated factory sensors (no physical hardware required)
          </p>
        </div>
      </div>

      {msg && <div className="banner banner-info">{msg}</div>}

      <VirtualFactoryView
        devices={devices}
        readings={readings}
        running={running}
        onToggleDevice={handleToggle}
      />

      <div className="card">
        <div className="card-title">
          <Cpu size={18} color="#38bdf8" /> Registered Sensors ({devices.length})
        </div>
        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading devices...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Device ID</th>
                  <th>Name</th>
                  <th>Sensor Type</th>
                  <th>Normal Range</th>
                  <th>Authorized</th>
                  <th>Status</th>
                  <th>Last Seen</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.device_id}>
                    <td className="mono">{d.device_id}</td>
                    <td>{d.name}</td>
                    <td>{d.sensor_type}</td>
                    <td>
                      {d.min_normal} – {d.max_normal} {d.unit}
                    </td>
                    <td>
                      <span className={`badge ${d.is_authorized ? "badge-green" : "badge-red"}`}>
                        {d.is_authorized ? "Authorized" : "Blocked"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${d.status === "online" ? "badge-green" : "badge-amber"}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="mono">{d.last_seen?.slice(11, 19) || "--"}</td>
                    <td>
                      <button
                        className={`btn ${d.status === "online" ? "btn-amber" : "btn-green"}`}
                        style={{ padding: "0.35rem 0.7rem", fontSize: "0.78rem" }}
                        onClick={() => handleToggle(d.device_id)}
                      >
                        <Power size={13} />
                        {d.status === "online" ? "Set Offline" : "Set Online"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
