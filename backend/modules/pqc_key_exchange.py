"""Post-Quantum Key Establishment using ML-KEM-768 (NIST FIPS 203) and HKDF-SHA256."""

import hashlib
import os
import time
import uuid
from datetime import datetime, timezone

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from pqcrypto.kem import ml_kem_768

from database.database import db_session


class PQCKeyExchangeManager:
    """Manages ML-KEM-768 keypairs, encapsulation/decapsulation, and HKDF key derivation."""

    def __init__(self):
        self._public_key = None
        self._secret_key = None  # Never exposed outside backend memory
        self._aes_key = None     # Never exposed outside backend memory
        self.key_id = None
        self.established_at = None
        self.last_metrics = None

    def establish_session_key(self, device_id="SYSTEM-GATEWAY"):
        """Generate ML-KEM-768 keys, encapsulate/decapsulate, and derive AES-256 key."""
        t0 = time.perf_counter()

        # 1. Server generates ML-KEM-768 keypair
        public_key, secret_key = ml_kem_768.keygen()

        # 2. IoT device encapsulates a shared secret using server's public key
        ciphertext, shared_secret_device = ml_kem_768.encaps(public_key)

        # 3. Server decapsulates ciphertext using its private secret key
        shared_secret_server = ml_kem_768.decaps(secret_key, ciphertext)

        if shared_secret_device != shared_secret_server:
            raise RuntimeError("ML-KEM shared secret mismatch during decapsulation.")

        # 4. Derive a 256-bit (32-byte) AES-GCM key using HKDF-SHA256
        salt = os.urandom(16)
        hkdf = HKDF(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            info=b"quantum-iiot-aes-256-gcm-session",
        )
        aes_key = hkdf.derive(shared_secret_server)

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 3)

        self._public_key = public_key
        self._secret_key = secret_key
        self._aes_key = aes_key
        self.key_id = f"KEM-{uuid.uuid4().hex[:10].upper()}"
        self.established_at = datetime.now(timezone.utc).isoformat()

        pk_preview = public_key[:16].hex() + "..."
        ct_preview = ciphertext[:16].hex() + "..."
        key_fingerprint = hashlib.sha256(aes_key).hexdigest()[:16]

        self.last_metrics = {
            "key_id": self.key_id,
            "algorithm": "ML-KEM-768 (NIST FIPS 203) + HKDF-SHA256",
            "status": "established",
            "device_id": device_id,
            "public_key_bytes": len(public_key),
            "ciphertext_bytes": len(ciphertext),
            "shared_secret_bytes": len(shared_secret_server),
            "derived_aes_key_bits": len(aes_key) * 8,
            "public_key_preview": pk_preview,
            "ciphertext_preview": ct_preview,
            "aes_key_fingerprint": key_fingerprint,
            "key_exchange_ms": elapsed_ms,
            "established_at": self.established_at,
        }

        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO cryptographic_events (
                    event_type, algorithm, device_id, key_id, status,
                    details, public_key_preview, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "ML_KEM_KEY_EXCHANGE",
                    "ML-KEM-768 + HKDF-SHA256",
                    device_id,
                    self.key_id,
                    "success",
                    f"Established 256-bit AES key in {elapsed_ms} ms (pk={len(public_key)}B, ct={len(ciphertext)}B)",
                    pk_preview,
                    self.established_at,
                ),
            )

        return self.last_metrics

    def get_aes_key(self):
        """Return the active 256-bit AES key (server-side only), establishing one if needed."""
        if self._aes_key is None:
            self.establish_session_key()
        return self._aes_key, self.key_id

    def get_status(self):
        """Return safe public metadata about the current ML-KEM session."""
        if not self.last_metrics:
            return {
                "status": "not_established",
                "algorithm": "ML-KEM-768 (NIST FIPS 203) + HKDF-SHA256",
            }
        return self.last_metrics


pqc_key_manager = PQCKeyExchangeManager()
