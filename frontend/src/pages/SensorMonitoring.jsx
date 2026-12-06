import { useCallback, useEffect, useState } from "react";
import { Activity, Play, RefreshCw, Square } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import VirtualFactoryView from "../components/VirtualFactoryView";
import { iotAPI } from "../services/api";

export default function SensorMonitoring() {
  const [readings, setReadings] = useState([]);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [running, setRunning] = useState(false);

  const loadData = useCallback(async () => {
    const [devRes, senRes, statRes] = await Promise.all([
      iotAPI.getDevices(),
      iotAPI.getSensors(50, selectedDevice),
      iotAPI.getSimulationStatus(),
    ]);
    setDevices(devRes.data.devices || []);
    setReadings(senRes.data.readings || []);
    setRunning(Boolean(statRes.data.status?.running));
  }, [selectedDevice]);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 2500);
    return () => clearInterval(timer);
  }, [loadData]);

  const toggleSimulation = async () => {
    if (running) {
      await iotAPI.stopSimulation();
    } else {
      await iotAPI.startSimulation(2);
    }
    loadData();
  };

  const handleToggleDevice = async (deviceId) => {
    await iotAPI.toggleDevice(deviceId);
    loadData();
  };

  const chartData = [...readings]
    .slice(0, 25)
    .reverse()
    .map((r) => ({
      seq: `#${r.sequence_number}`,
      value: r.value,
      device: r.device_id,
    }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Sensor Monitoring</h1>
          <p className="page-subtitle">
            Real-time industrial telemetry with normal/abnormal threshold detection
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
          <select
            className="select"
            style={{ width: "210px" }}
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
          >
            <option value="">All Sensors</option>
            {devices.map((d) => (
              <option key={d.device_id} value={d.device_id}>
                {d.device_id} ({d.sensor_type})
              </option>
            ))}
          </select>
          <button className={`btn ${running ? "btn-red" : "btn-green"}`} onClick={toggleSimulation}>
            {running ? <Square size={15} /> : <Play size={15} />}
            {running ? "Stop Simulation" : "Start Simulation"}
          </button>
          <button className="btn btn-outline" onClick={loadData}>
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <VirtualFactoryView
        devices={devices}
        readings={readings}
        running={running}
        onToggleDevice={handleToggleDevice}
      />

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div className="card-title">
          <Activity size={18} color="#38bdf8" /> Sensor Reading Trend
        </div>
        <div style={{ height: "250px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="seq" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a" }} />
              <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recent Sensor History</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Seq #</th>
                <th>Device ID</th>
                <th>Type</th>
                <th>Value</th>
                <th>Status</th>
                <th>Message ID</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.id}>
                  <td>{r.sequence_number}</td>
                  <td className="mono">{r.device_id}</td>
                  <td>{r.sensor_type}</td>
                  <td>
                    <strong>
                      {r.value} {r.unit}
                    </strong>
                  </td>
                  <td>
                    <span className={`badge ${r.status === "normal" ? "badge-green" : "badge-red"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="mono">{r.message_id?.slice(0, 14)}...</td>
                  <td className="mono">{r.recorded_at?.slice(11, 19)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
