# Quantum-Enhanced Security for Industrial IoT using Post-Quantum Cryptography

A software-based Industrial IoT (IIoT) security simulation and monitoring platform built with **Flask**, **React + Vite**, **SQLite**, **AES-256-GCM**, **HKDF**, **ML-KEM-768 (NIST FIPS 203)**, and **ML-DSA-65 (NIST FIPS 204)**.

## Project Structure
- `backend/` — Flask REST API, PQC & AES modules, virtual IIoT sensor simulator, attack simulator, intrusion detection, and SQLite database.
- `frontend/` — React + Vite cybersecurity dashboard.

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
