import axios from "axios";

export const API_BASE_URL = "http://127.0.0.1:5000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("iiot_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("iiot_token");
      localStorage.removeItem("iiot_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => api.post("/login", { username, password }),
  signup: (payload) => api.post("/signup", payload),
  logout: () => api.post("/logout"),
  me: () => api.get("/auth/me"),
};

export const iotAPI = {
  getDevices: () => api.get("/devices"),
  createDevice: (payload) => api.post("/devices", payload),
  toggleDevice: (deviceId, status) => api.post(`/devices/${deviceId}/toggle`, { status }),
  getSensors: (limit = 50, deviceId = "") =>
    api.get(`/sensors?limit=${limit}${deviceId ? `&device_id=${deviceId}` : ""}`),
  startSimulation: (interval_seconds = 2) =>
    api.post("/simulation/start", { interval_seconds }),
  stopSimulation: () => api.post("/simulation/stop"),
  getSimulationStatus: () => api.get("/simulation/status"),
};

export const cryptoAPI = {
  keyExchange: (device_id = "SYSTEM-GATEWAY") =>
    api.post("/pqc/key-exchange", { device_id }),
  getStatus: () => api.get("/pqc/status"),
  encrypt: (payload, device_id = "SYSTEM-GATEWAY") =>
    api.post("/encryption/encrypt", { payload, device_id }),
  decrypt: (nonce, ciphertext, device_id = "SYSTEM-GATEWAY") =>
    api.post("/encryption/decrypt", { nonce, ciphertext, device_id }),
  sign: (message, device_id = "SYSTEM-GATEWAY") =>
    api.post("/signature/sign", { message, device_id }),
  verify: (message, signature, device_id = "SYSTEM-GATEWAY") =>
    api.post("/signature/verify", { message, signature, device_id }),
  getEvents: (limit = 30) => api.get(`/crypto/events?limit=${limit}`),
};

export const securityAPI = {
  simulateAttack: (attack_type, device_id = "IIOT-TEMP-01") =>
    api.post("/attack/simulate", { attack_type, device_id }),
  getAlerts: (limit = 50) => api.get(`/security/alerts?limit=${limit}`),
  resolveAlert: (id) => api.post(`/security/alerts/${id}/resolve`),
  getLogs: (limit = 50) => api.get(`/security/logs?limit=${limit}`),
};

export const performanceAPI = {
  getResults: (run = false) => api.get(`/performance/results?run=${run}`),
};

export const saasAPI = {
  getPlans: () => api.get("/saas/plans"),
  getWorkspace: () => api.get("/saas/workspace"),
  changePlan: (plan) => api.post("/saas/plan", { plan }),
  getTeam: () => api.get("/saas/team"),
  inviteMember: (payload) => api.post("/saas/team/invite", payload),
  removeMember: (id) => api.delete(`/saas/team/${id}`),
  getApiKeys: () => api.get("/saas/api-keys"),
  createApiKey: (payload) => api.post("/saas/api-keys", payload),
  revokeApiKey: (id) => api.delete(`/saas/api-keys/${id}`),
};

export default api;
