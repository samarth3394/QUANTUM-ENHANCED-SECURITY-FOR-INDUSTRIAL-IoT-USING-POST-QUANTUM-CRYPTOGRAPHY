# PowerPoint Presentation Outline (15 Slides)
**Project:** Quantum-Enhanced Security for Industrial IoT Using Post-Quantum Cryptography

1. **Slide 1 – Title Slide**: Project Title, Student Name, Guide Name, Department, Academic Year.
2. **Slide 2 – Introduction**: What is Industrial IoT (IIoT) and why sensor security matters.
3. **Slide 3 – Problem Statement**: Quantum threat (Shor's algorithm breaking RSA/ECC) & "Harvest Now, Decrypt Later".
4. **Slide 4 – Objectives**: 10 core objectives (virtual IIoT, ML-KEM, AES-256-GCM, ML-DSA, IDS, attack simulation, benchmarking).
5. **Slide 5 – Existing vs. Proposed System**: Comparison table (RSA/ECC vs NIST FIPS 203/204 PQC).
6. **Slide 6 – System Architecture**: Architecture diagram (Virtual Sensors → Flask → ML-KEM/HKDF/AES-GCM/ML-DSA → IDS → SQLite → React Dashboard).
7. **Slide 7 – Technology Stack**: React + Vite + Recharts + Axios | Python + Flask + `pqcrypto` + `cryptography` + SQLite.
8. **Slide 8 – Virtual IIoT Simulation**: 5 virtual sensors, normal/abnormal detection, online/offline toggling.
9. **Slide 9 – Post-Quantum Key Exchange (ML-KEM-768)**: Keygen, Encapsulation, Decapsulation, and HKDF-SHA256 derivation.
10. **Slide 10 – Authenticated Encryption (AES-256-GCM)**: Unique 96-bit nonce + 16-byte authentication tag.
11. **Slide 11 – Digital Signatures (ML-DSA-65)**: Signing, verification, and tamper detection.
12. **Slide 12 – Cyberattack Simulation & IDS**: 5 simulated attacks & multi-layer IDS checks.
13. **Slide 13 – Performance Comparison**: Benchmark charts & table (RSA-2048 vs ML-KEM-768 vs ML-DSA-65 vs AES-256-GCM) with hardware disclaimer.
14. **Slide 14 – Advantages, Limitations & Future Scope**: Clear academic honesty on simulated sensors & hardware scope.
15. **Slide 15 – Conclusion & Live Demo**: Summary + Q&A.
