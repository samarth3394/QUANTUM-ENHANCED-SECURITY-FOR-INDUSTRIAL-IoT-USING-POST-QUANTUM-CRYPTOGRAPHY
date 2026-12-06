import { useEffect, useState } from "react";
import { Cpu, Plus, Power, Sparkles } from "lucide-react";
import VirtualFactoryView from "../components/VirtualFactoryView";
import { iotAPI } from "../services/api";

const VIRTUAL_SENSOR_PRESETS = [
  {
    prefix: "IIOT-CNC-TEMP",
    name: "CNC Spindle Thermal Sensor",
    sensor_type: "Temperature",
    unit: "°C",
    min_normal: 20,
    max_normal: 75,
    min_range: 10,
    max_range: 110,
  },
  {
    prefix: "IIOT-COOL-PRES",
    name: "Coolant Flow Pressure Sensor",
    sensor_type: "Pressure",
    unit: "bar",
    min_normal: 1.5,
    max_normal: 7.5,
    min_range: 0.2,
    max_range: 12,
  },
  {
    prefix: "IIOT-BAT-HUMD",
    name: "Battery Room Humidity Sensor",
    sensor_type: "Humidity",
    unit: "%RH",
    min_normal: 30,
    max_normal: 60,
    min_range: 15,
    max_range: 95,
  },
  {
    prefix: "IIOT-CONV-VIBR",
    name: "Conveyor Motor Vibration Sensor",
    sensor_type: "Vibration",
    unit: "mm/s",
    min_normal: 0.2,
    max_normal: 4.0,
    min_range: 0,
    max_range: 10,
  },
  {
    prefix: "IIOT-GAS-LEAK",
    name: "Ammonia / Methane Gas Sensor",
    sensor_type: "Gas",
    unit: "ppm",
    min_normal: 0,
    max_normal: 45,
    min_range: 0,
    max_range: 150,
  },
  {
    prefix: "IIOT-GRID-VOLT",
    name: "Smart Grid Voltage Monitor",
    sensor_type: "Voltage",
    unit: "V",
    min_normal: 210,
    max_normal: 245,
    min_range: 180,
    max_range: 270,
  },
];

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newDevice, setNewDevice] = useState({
    device_id: "",
    name: "",
    sensor_type: "Temperature",
    unit: "°C",
    min_normal: 20,
    max_normal: 75,
    min_range: 10,
    max_range: 110,
  });

  const applyPreset = (preset) => {
    const nextNum = String(devices.length + 1).padStart(2, "0");
    setNewDevice({
      device_id: `${preset.prefix}-${nextNum}`,
      name: preset.name,
      sensor_type: preset.sensor_type,
      unit: preset.unit,
      min_normal: preset.min_normal,
      max_normal: preset.max_normal,
      min_range: preset.min_range,
      max_range: preset.max_range,
    });
  };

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

  const handleProvision = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      const res = await iotAPI.createDevice(newDevice);
      setMsg(res.data.message);
      setNewDevice({
        device_id: "",
        name: "",
        sensor_type: "Temperature",
        unit: "°C",
        min_normal: 20,
        max_normal: 75,
        min_range: 10,
        max_range: 110,
      });
      setShowForm(false);
      fetchDevices();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to provision device.");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Industrial IoT Devices</h1>
          <p className="page-subtitle">
            Manage provisioned fleet sensors and virtual factory telemetry
          </p>
        </div>
        <button className="btn" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Provision Device
        </button>
      </div>

      {msg && <div className="banner banner-info">{msg}</div>}
      {error && <div className="banner banner-error">{error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: "1.25rem" }}>
          <div className="card-title">
            <Sparkles size={17} color="#2563eb" /> Provision New Virtual Sensor (100% Software-Simulated)
          </div>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
            Click any suggested virtual sensor below to auto-fill all details — no physical hardware needed:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            {VIRTUAL_SENSOR_PRESETS.map((preset) => (
              <button
                key={preset.prefix}
                type="button"
                className="btn btn-outline"
                style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem" }}
                onClick={() => applyPreset(preset)}
              >
                + {preset.name} ({preset.unit})
              </button>
            ))}
          </div>
          <form onSubmit={handleProvision} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: "160px" }}
              placeholder="Device ID (e.g. IIOT-CNC-TEMP-06)"
              value={newDevice.device_id}
              onChange={(e) => setNewDevice({ ...newDevice, device_id: e.target.value })}
              required
            />
            <input
              className="input"
              style={{ flex: 1.5, minWidth: "200px" }}
              placeholder="Sensor Name (click a suggestion above)"
              value={newDevice.name}
              onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
              required
            />
            <select
              className="input"
              style={{ width: "160px" }}
              value={newDevice.sensor_type}
              onChange={(e) => setNewDevice({ ...newDevice, sensor_type: e.target.value })}
            >
              <option value="Temperature">Temperature</option>
              <option value="Pressure">Pressure</option>
              <option value="Humidity">Humidity</option>
              <option value="Vibration">Vibration</option>
              <option value="Gas">Gas</option>
              <option value="Voltage">Voltage</option>
            </select>
            <input
              className="input"
              style={{ width: "90px" }}
              placeholder="Unit"
              value={newDevice.unit}
              onChange={(e) => setNewDevice({ ...newDevice, unit: e.target.value })}
              required
            />
            <button className="btn" type="submit">Add Virtual Sensor</button>
          </form>
        </div>
      )}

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
