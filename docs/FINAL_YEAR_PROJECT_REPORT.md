# FINAL YEAR PROJECT REPORT
## Quantum-Enhanced Security for Industrial IoT Using Post-Quantum Cryptography

---

## 1. Project Abstract
Industrial Internet of Things (IIoT) environments rely on continuous sensor telemetry to monitor critical machinery such as boilers, turbines, pressure vessels, and chemical lines. Traditional public-key algorithms such as RSA and ECC rely on mathematical problems (integer factorization and discrete logarithms) that can be broken in polynomial time by large-scale quantum computers using Shor's algorithm. Even today, adversaries can capture encrypted IIoT traffic under "Harvest Now, Decrypt Later" attacks.

This project presents a **software-based Industrial IoT Security System** that protects simulated industrial sensor communications using **NIST-standardized Post-Quantum Cryptography (PQC)**: **ML-KEM-768 (NIST FIPS 203)** for quantum-resistant key establishment, **HKDF-SHA256** for key derivation, **AES-256-GCM** for authenticated sensor data encryption, and **ML-DSA-65 (NIST FIPS 204)** for quantum-resistant digital signatures. The system includes a Python-based virtual IIoT simulator (5 sensors, no physical hardware required), an Intrusion Detection System (IDS), a controlled cyberattack simulator, a SQLite audit database, a performance benchmarking engine, and a React.js cybersecurity monitoring dashboard.

---

## 2. Introduction
Industrial IoT connects operational technology (OT) sensors to central monitoring servers. While symmetric encryption like AES-256 remains strong against quantum computers (Grover's algorithm only halves effective key search security, leaving 128-bit post-quantum security), key exchange and digital signatures based on RSA/ECC are vulnerable. To prepare industrial systems for the post-quantum era, NIST finalized FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) in 2024. This academic project demonstrates how those standards integrate into an end-to-end IIoT monitoring pipeline.

---

## 3. Problem Statement
1. Current IoT security deployments depend on RSA or ECDH/ECDSA, which are vulnerable to future quantum computers.
2. Industrial sensor networks are exposed to data tampering, unauthorized rogue devices, forged signatures, and replay attacks.
3. Students and engineers lack an accessible, hardware-free software platform to visualize and benchmark PQC algorithms alongside live IIoT telemetry.

---

## 4. Project Objectives
1. Develop a virtual Industrial IoT environment simulating 5 industrial sensors without physical hardware.
2. Generate real-time simulated sensor data with normal and abnormal threshold detection.
3. Establish shared encryption keys using NIST FIPS 203 (**ML-KEM-768**) and **HKDF-SHA256**.
4. Encrypt sensor payloads using **AES-256-GCM** with a unique 96-bit nonce per operation.
5. Authenticate sensor messages using NIST FIPS 204 (**ML-DSA-65**) digital signatures.
6. Detect unauthorized devices, tampered ciphertexts, invalid signatures, and replay attacks via an IDS.
7. Simulate five controlled cyberattacks and log all security events in SQLite.
8. Visualize live telemetry, alerts, and cryptographic operations in a React.js dashboard.
9. Benchmark traditional (**RSA-2048**) vs. post-quantum (**ML-KEM-768**, **ML-DSA-65**) performance.

---

## 5. Existing System
- Uses RSA-2048 or ECC (P-256) for key exchange and signatures.
- Vulnerable to Shor's algorithm on future fault-tolerant quantum computers.
- Often lacks integrated replay protection, multi-layer IDS inspection, or real-time cryptographic observability for students.

---

## 6. Proposed System
- Replaces RSA/ECC key exchange with **ML-KEM-768 (FIPS 203)** and **HKDF-SHA256**.
- Replaces RSA/ECDSA signatures with **ML-DSA-65 (FIPS 204)**.
- Uses **AES-256-GCM** for authenticated encryption with unique nonces.
- Adds a multi-layer **Intrusion Detection System** checking device authorization, replay protection (`message_id`, `sequence_number`, timestamp), AES-GCM tag integrity, and ML-DSA signature validity.
- Provides a full-stack **Flask + SQLite + React.js** web application.

---

## 7. Literature Review
1. **NIST FIPS 203 (2024)** – *Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM)*: Standardizes Kyber for quantum-resistant key establishment.
2. **NIST FIPS 204 (2024)** – *Module-Lattice-Based Digital Signature Standard (ML-DSA)*: Standardizes Dilithium for quantum-resistant authentication.
3. **Shor, P. W. (1994)** – *Algorithms for Quantum Computation: Discrete Logarithms and Factoring*: Demonstrates polynomial-time breaking of RSA and ECC.
4. **NIST SP 800-38D** – *Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM)*: Defines AES-GCM authenticated encryption.

---

## 8. System Requirements
### Software Requirements
- **Operating System:** Windows 10/11, Linux, or macOS
- **Backend:** Python 3.10+, Flask 3.1, Flask-CORS, Flask-SocketIO, `pqcrypto` 1.0.0, `cryptography`, `paho-mqtt`
- **Frontend:** Node.js 18+, npm, React 19, Vite 6, Axios, React Router, Recharts, Lucide React
- **Database:** SQLite 3

### Hardware Requirements (Minimum)
- Dual-core CPU, 4 GB RAM, 1 GB free disk space (no Arduino, ESP32, or Raspberry Pi required).

---

## 9. System Architecture
```mermaid
flowchart TD
    A["Virtual Industrial IoT Sensors (5 Sensors)"] --> B["Python IoT Simulator"]
    B --> C["Flask Backend REST & SocketIO"]
    C --> D["ML-KEM-768 Key Establishment (FIPS 203)"]
    D --> E["HKDF-SHA256 Key Derivation"]
    E --> F["AES-256-GCM Encryption"]
    F --> G["ML-DSA-65 Digital Signature (FIPS 204)"]
    G --> H["Intrusion Detection System (IDS)"]
    H --> I["SQLite Database (7 Tables)"]
    I --> J["React.js + Vite Cybersecurity Dashboard"]
```

---

## 10. Data Flow Diagram (DFD)
```mermaid
flowchart LR
    Sensor["Virtual Sensor"] -->|"1. Raw Reading + Seq + UUID"| Sim["IoT Simulator"]
    Sim -->|"2. Payload"| PQC["ML-KEM + HKDF + AES-GCM + ML-DSA"]
    PQC -->|"3. Encrypted & Signed Packet"| IDS["Intrusion Detection System"]
    IDS -->|"4a. Valid Packet"| DB[("SQLite DB")]
    IDS -->|"4b. Violation Alert"| Alert[("Security Alerts")]
    DB -->|"5. JSON API"| UI["React Dashboard"]
    Alert -->|"6. Live Alert"| UI
```

---

## 11. Use Case Diagram
```mermaid
flowchart LR
    Admin(["Admin User"])
    Admin --> UC1["Login / Logout"]
    Admin --> UC2["Start / Stop IoT Simulation"]
    Admin --> UC3["Toggle Device Online / Offline"]
    Admin --> UC4["Perform ML-KEM Key Exchange"]
    Admin --> UC5["Encrypt / Decrypt Sensor Data"]
    Admin --> UC6["Sign / Verify with ML-DSA"]
    Admin --> UC7["Simulate 5 Cyberattacks"]
    Admin --> UC8["View Alerts & Benchmarks"]
```

---

## 12. Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    ADMIN_USERS {
        int id PK
        string username
        string password_hash
        string role
    }
    IOT_DEVICES {
        int id PK
        string device_id UK
        string name
        string sensor_type
        string status
        int is_authorized
    }
    SENSOR_READINGS {
        int id PK
        string device_id FK
        float value
        string status
        int sequence_number
        string message_id
    }
    CRYPTOGRAPHIC_EVENTS {
        int id PK
        string event_type
        string algorithm
        string key_id
        string status
    }
    SECURITY_ALERTS {
        int id PK
        string alert_type
        string severity
        string device_id
        string status
    }
    ATTACK_LOGS {
        int id PK
        string attack_type
        string target_device_id
        int detected
        string detection_reason
    }
    PERFORMANCE_RESULTS {
        int id PK
        string algorithm
        float keygen_ms
        float operation_ms
        int public_key_bytes
    }
    IOT_DEVICES ||--o{ SENSOR_READINGS : generates
```

---

## 13. Module Description
1. **Admin Login & Authentication (`auth_routes.py`)**: Werkzeug password hashing + signed `itsdangerous` bearer tokens + logout revocation.
2. **Industrial IoT Simulation (`iot_simulator.py`)**: Simulates Temperature, Pressure, Humidity, Vibration, and Gas sensors with normal/abnormal bounds and online/offline toggling.
3. **Post-Quantum Key Exchange (`pqc_key_exchange.py`)**: ML-KEM-768 keygen/encaps/decaps + HKDF-SHA256 256-bit AES key derivation.
4. **Sensor Data Encryption (`encryption.py`)**: AES-256-GCM with fresh 96-bit nonces and authentication tag verification.
5. **Digital Signature (`digital_signature.py`)**: ML-DSA-65 signing and verification.
6. **Cyberattack Simulation (`attack_simulator.py`)**: Simulates Data Tampering, Unauthorized Device, Invalid Signature, Replay Attack, and Modified Message.
7. **Intrusion Detection System (`intrusion_detection.py`)**: Multi-layer verification generating `security_alerts`.
8. **Performance Comparison (`performance.py`)**: Benchmarks RSA-2048 vs ML-KEM-768 vs ML-DSA-65 vs AES-256-GCM.
9. **React.js Dashboard (`frontend/src/pages/`)**: 10-page dark-theme UI with Recharts visualizations.

---

## 14. Implementation Details
- **Backend:** Flask (`http://127.0.0.1:5000`), modular blueprints (`auth`, `iot`, `crypto`, `security`, `performance`), SQLite persistence.
- **Frontend:** React + Vite (`http://localhost:5173`), Axios interceptors, React Router v7, Recharts.
- **Security Practice:** Private keys, shared secrets, and derived AES keys remain strictly in backend memory and are never transmitted to the browser or stored in plaintext logs.

---

## 15. Testing
All 12 automated unit/integration test methods in `backend/tests/test_end_to_end.py` (covering all 14 required test cases) passed in `0.362s` (`unittest discover -s tests -v`), and the React production bundle built cleanly (`npm run build`).

---

## 16. Results & Screenshots Guide
For your final report, capture screenshots of:
1. Login Page (`/login`)
2. Main Dashboard (`/`) with simulation running
3. IoT Devices (`/devices`) & Sensor Monitoring (`/sensors`)
4. PQC Key Management (`/pqc`), AES-256-GCM (`/encryption`), and ML-DSA (`/signature`)
5. Attack Simulation (`/attacks`) showing blocked attacks & Security Logs (`/logs`)
6. Performance Analysis (`/performance`) showing Recharts comparison graphs

---

## 17. Advantages
- Protects IIoT telemetry against future quantum computing threats using NIST-standardized algorithms.
- Zero hardware cost — runs entirely in software.
- Real-time visibility into sensor anomalies, cryptographic operations, and attack detection.

---

## 18. Limitations
- IoT sensors are software-simulated rather than physical hardware nodes.
- Performance benchmarks reflect the local host CPU/OS and cannot be generalized to constrained microcontrollers.
- No single application is 100% immune to all threats (e.g., endpoint compromise or physical side-channel attacks).

---

## 19. Future Scope
- Deploying PQC onto embedded hardware (ESP32 / Raspberry Pi) using `liboqs` C libraries.
- Integrating a live Mosquitto MQTT broker with TLS 1.3 hybrid PQC cipher suites.
- Role-based multi-user access control and automated key rotation policies.

---

## 20. Conclusion
The project successfully demonstrates an end-to-end, NIST-compliant Post-Quantum Cryptography security architecture for Industrial IoT, combining **ML-KEM-768**, **HKDF-SHA256**, **AES-256-GCM**, **ML-DSA-65**, and an **Intrusion Detection System** inside a modern React + Flask web platform.

---

## 21. References
1. NIST FIPS 203 – Module-Lattice-Based Key-Encapsulation Mechanism Standard (2024).
2. NIST FIPS 204 – Module-Lattice-Based Digital Signature Standard (2024).
3. PQClean / `pqcrypto` Python Bindings Documentation.
4. Python `cryptography` Library Documentation (AES-GCM, HKDF, RSA).
5. Flask & React.js Official Documentation.
