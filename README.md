# Quantum-Enhanced Security for Industrial IoT using Post-Quantum Cryptography

A software-based Industrial IoT (IIoT) security simulation and monitoring platform built with **Flask**, **React + Vite**, **SQLite**, **AES-256-GCM**, **HKDF-SHA256**, **ML-KEM-768 (NIST FIPS 203)**, and **ML-DSA-65 (NIST FIPS 204)**.

## Features
- **Virtual Industrial IoT Simulator**: 5 software-simulated sensors (Temperature, Pressure, Humidity, Vibration, Gas) with normal/abnormal detection and online/offline toggling.
- **Post-Quantum Key Exchange**: `ML-KEM-768` (FIPS 203) + `HKDF-SHA256` deriving 256-bit AES keys (private keys never leave the server).
- **Authenticated Encryption**: `AES-256-GCM` with unique 96-bit nonces and authentication tag verification.
- **Post-Quantum Digital Signatures**: `ML-DSA-65` (FIPS 204) signing and verification.
- **Intrusion Detection & Attack Simulation**: Detects Data Tampering, Unauthorized Devices, Invalid Signatures, Replay Attacks, and Modified Messages.
- **Performance Benchmarking**: Compares `RSA-2048`, `ML-KEM-768`, `ML-DSA-65`, and `AES-256-GCM` with Recharts visualizations.

## Running Locally

### 1. Backend (`http://127.0.0.1:5000`)
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python app.py
```

### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm run dev
```

### 3. Run Automated Tests (14 Test Cases)
```powershell
cd backend
.\venv\Scripts\python.exe -m unittest discover -s tests -v
```

## Academic Documentation
- [Final Year Project Report](docs/FINAL_YEAR_PROJECT_REPORT.md)
- [PowerPoint Presentation Outline](docs/PPT_PRESENTATION_OUTLINE.md)
- [Viva Q&A and Live Demo Script](docs/VIVA_QA_AND_DEMO_SCRIPT.md)
