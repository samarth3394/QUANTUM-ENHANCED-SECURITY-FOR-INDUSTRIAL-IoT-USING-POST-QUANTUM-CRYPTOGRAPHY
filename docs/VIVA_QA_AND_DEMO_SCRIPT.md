# Viva Questions & Answers + Live Demonstration Script

## Part A: Viva Questions & Answers (Simple English + Marathi Notes)

1. **What is Post-Quantum Cryptography (PQC)?**
   - PQC refers to cryptographic algorithms designed to be secure against both classical computers and future large-scale quantum computers.
   - *मराठीत:* असे सुरक्षा अल्गोरिदम जे सामान्य कॉम्प्युटरसोबतच भविष्यातील Quantum Computers सुद्धा तोडू शकणार नाहीत.

2. **Why can quantum computers break RSA and ECC?**
   - Shor's algorithm on a sufficiently large quantum computer can factor large integers (breaking RSA) and solve discrete logarithms (breaking ECC) exponentially faster than classical computers.

3. **What about AES-256? Is it broken by quantum computers?**
   - No. Grover's algorithm only provides a quadratic speedup, reducing AES-256's effective security to 128 bits, which is still considered secure.

4. **What is ML-KEM (NIST FIPS 203)?**
   - Module-Lattice-Based Key-Encapsulation Mechanism (formerly Kyber). It is used to securely establish a shared secret over an insecure channel.

5. **What is ML-DSA (NIST FIPS 204)?**
   - Module-Lattice-Based Digital Signature Algorithm (formerly Dilithium). It is used to sign messages and verify authenticity and integrity.

6. **Why do we use HKDF after ML-KEM?**
   - ML-KEM produces a shared secret; HKDF (HMAC-based Key Derivation Function with SHA-256) stretches and derives a cryptographically strong 256-bit AES session key bound to our application context.

7. **Why did you choose AES-256-GCM instead of AES-CBC?**
   - AES-GCM provides **Authenticated Encryption with Associated Data (AEAD)** — it encrypts data AND produces a 16-byte authentication tag that immediately detects any ciphertext tampering.

8. **Why is a unique nonce critical in AES-GCM?**
   - Reusing a nonce with the same AES-GCM key breaks confidentiality and authenticity. Our backend generates a fresh 96-bit random `os.urandom(12)` nonce for every encryption.

9. **How does your system prevent Replay Attacks?**
   - Every sensor packet carries a unique `message_id` (UUID), an increasing `sequence_number`, and a UTC timestamp. The IDS rejects any duplicate `message_id`, non-increasing `sequence_number`, or stale timestamp.

10. **Are private keys ever sent to the React frontend?**
    - Never. ML-KEM private keys, ML-DSA private signing keys, shared secrets, and derived AES keys stay strictly in Flask backend memory.

11. **Do you use any physical hardware?**
    - No. All 5 industrial sensors are software-simulated in Python (`iot_simulator.py`), making the project 100% reproducible on any laptop.

12. **Which algorithm had larger keys/signatures: RSA-2048 or ML-DSA-65?**
    - ML-DSA-65 has larger public keys (1952 B vs 294 B) and signatures (3309 B vs 256 B), which is a known trade-off of lattice-based PQC, while offering quantum resistance and very fast keygen/verification.

---

## Part B: Live Demonstration Script (5-Minute Panel Demo)

1. **Login (`/login`)**: Log in as `admin` (`Admin@IIoT2026`). Explain password hashing and bearer tokens.
2. **Start Simulation (`/`)**: Click **Start Simulation**. Show the 5 live sensor cards updating and the Recharts trend graph.
3. **Device Control (`/devices`)**: Click **Set Offline** on `IIOT-GAS-05` to show offline simulation, then **Set Online**.
4. **ML-KEM Key Exchange (`/pqc`)**: Click **Perform ML-KEM Key Exchange**. Point out `1184 B` public key, `1088 B` ciphertext, `256-bit` derived AES key, and that private keys are never exposed.
5. **AES-256-GCM (`/encryption`)**: Click **Encrypt Data** → **Decrypt & Verify Tag** (green success) → **Tamper Ciphertext & Test** (red rejection due to GCM tag mismatch).
6. **ML-DSA-65 (`/signature`)**: Click **Sign with ML-DSA-65** → **Verify Signature** (valid) → **Modify Message & Verify** (rejected).
7. **Attack Simulation (`/attacks`)**: Trigger **Replay Attack** and **Unauthorized Device Access**, showing the IDS check-by-check breakdown.
8. **Security Logs (`/logs`)**: Show logged alerts and attack audit history, and resolve an alert.
9. **Performance (`/performance`)**: Click **Run Live Benchmark** and explain the timing/size trade-offs and hardware disclaimer.
