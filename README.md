# QuantumShield Cloud — Post-Quantum IoT Security SaaS

**QuantumShield Cloud** is a multi-tenant Software-as-a-Service (SaaS) platform that protects Industrial IoT (IIoT) telemetry using **NIST-standardized Post-Quantum Cryptography** (**ML-KEM-768 / FIPS 203**, **ML-DSA-65 / FIPS 204**) and **AES-256-GCM**, paired with a 100% software-simulated virtual sensor fleet and real-time Intrusion Detection System (IDS).

---

## Screenshots

### SaaS Landing Page & Live Console Preview
![QuantumShield Cloud Landing Page](docs/screenshots/landing.png)

### Multi-Tenant Dashboard
![QuantumShield Dashboard](docs/screenshots/dashboard.png)

### 1-Click Virtual Sensor Fleet (100% Software-Simulated)
![Virtual IoT Devices & Presets](docs/screenshots/devices.png)

### Billing, Plans & Usage Quotas
![Billing and Plans](docs/screenshots/billing.png)

### API Keys & Edge Telemetry SDK
![API Keys and Edge SDK](docs/screenshots/api-keys.png)

### Workspace Signup
![Workspace Signup](docs/screenshots/signup.png)

---

## Key SaaS Capabilities

- **Multi-Tenant Organizations & Self-Serve Onboarding**: Organizations sign up at `/signup`, receive an isolated workspace (`org_id`), and manage their own devices, alerts, and team members.
- **Subscription Tiers & Live Quota Enforcement**:
  - **Starter (`$0/mo`)**: Up to 5 IoT devices, 10,000 PQC API calls/month, 2 team seats.
  - **Pro (`$49/mo`)**: Up to 50 IoT devices, 250,000 PQC API calls/month, 10 team seats.
  - **Enterprise (`$199/mo`)**: Up to 1,000 IoT devices, 5,000,000 PQC API calls/month, 100 team seats.
- **1-Click Virtual Sensor Fleet (Zero Hardware Required)**: Provision software-simulated industrial sensors (`CNC Spindle Thermal`, `Coolant Flow Pressure`, `Battery Room Humidity`, `Conveyor Motor Vibration`, `Ammonia/Methane Gas`, `Smart Grid Voltage`) with instant live telemetry.
- **Edge Gateway API Keys (`X-API-Key`)**: Generate SHA-256 hashed `qsh_live_...` API keys in the dashboard to ingest telemetry from external devices or scripts via `POST /api/v1/ingest`.
- **Team & Role-Based Access Control (RBAC)**: Invite organization members with `owner`, `admin`, `analyst`, or `viewer` roles within plan seat limits.
- **Post-Quantum Cryptography & IDS**:
  - **ML-KEM-768 (FIPS 203) + HKDF-SHA256**: Quantum-resistant key encapsulation deriving 256-bit AES keys.
  - **AES-256-GCM**: Unique 96-bit nonce per reading with authentication tag verification.
  - **ML-DSA-65 (FIPS 204)**: Digital signatures blocking tampered payloads, replay attacks, and rogue devices.
  - **Live Benchmarking**: Side-by-side latency and payload size comparison (`RSA-2048` vs `ML-KEM-768` vs `ML-DSA-65`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API & PQC** | Python, Flask, Flask-SocketIO, `pqcrypto` (ML-KEM-768, ML-DSA-65), `cryptography` (AES-256-GCM, HKDF, RSA-2048) |
| **Database** | SQLite (9 multi-tenant tables: `organizations`, `admin_users`, `api_keys`, `iot_devices`, `sensor_readings`, `cryptographic_events`, `security_alerts`, `attack_logs`, `performance_results`) |
| **Frontend SaaS UI** | React 19, Vite, React Router, Axios, Recharts, Lucide Icons |

---

## Quick Start (Local Development)

### 1. Start the Backend (`http://127.0.0.1:5000`)
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python app.py
```

### 2. Start the Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

### 3. Run Automated Tests (15 Test Cases)
```powershell
cd backend
.\venv\Scripts\python.exe -m unittest discover -s tests -v
```

---

## Telemetry Ingest API Quickstart

Create an API key under **API Keys & SDK** in the dashboard, then stream telemetry from any edge gateway or script:

```bash
curl -X POST http://127.0.0.1:5000/api/v1/ingest \
  -H "Content-Type: application/json" \
  -H "X-API-Key: qsh_live_YOUR_API_KEY" \
  -d '{"device_id":"IIOT-TEMP-01","sensor_type":"Temperature","value":46.8,"unit":"°C"}'
```

---

## Documentation & Presentation
- [QuantumShield SaaS Presentation (PPTX)](docs/QuantumShield_SaaS_Presentation.pptx)
- [Project Report](docs/FINAL_YEAR_PROJECT_REPORT.md)
- [Viva Q&A and Live Demo Script](docs/VIVA_QA_AND_DEMO_SCRIPT.md)
