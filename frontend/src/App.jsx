import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AttackSimulation from "./pages/AttackSimulation";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import DigitalSignature from "./pages/DigitalSignature";
import Encryption from "./pages/Encryption";
import Login from "./pages/Login";
import PQCSecurity from "./pages/PQCSecurity";
import Performance from "./pages/Performance";
import SecurityLogs from "./pages/SecurityLogs";
import SensorMonitoring from "./pages/SensorMonitoring";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="devices" element={<Devices />} />
          <Route path="sensors" element={<SensorMonitoring />} />
          <Route path="pqc" element={<PQCSecurity />} />
          <Route path="encryption" element={<Encryption />} />
          <Route path="signature" element={<DigitalSignature />} />
          <Route path="attacks" element={<AttackSimulation />} />
          <Route path="logs" element={<SecurityLogs />} />
          <Route path="performance" element={<Performance />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
