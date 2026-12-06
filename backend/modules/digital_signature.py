"""Post-Quantum Digital Signatures using ML-DSA-65 (NIST FIPS 204)."""

import base64
import hashlib
import json
import time
import uuid
from datetime import datetime, timezone

from pqcrypto.sign import ml_dsa_65

from database.database import db_session


class DigitalSignatureManager:
    """Manages ML-DSA-65 signing keys, message signing, and signature verification."""

    def __init__(self):
        self._public_key = None
        self._secret_key = None  # Never exposed outside backend memory
        self.key_id = None
        self.generated_at = None

    def generate_keys(self):
        """Generate a new ML-DSA-65 signing keypair."""
        public_key, secret_key = ml_dsa_65.keygen()
        self._public_key = public_key
        self._secret_key = secret_key
        self.key_id = f"DSA-{uuid.uuid4().hex[:10].upper()}"
        self.generated_at = datetime.now(timezone.utc).isoformat()
        return self.get_status()

    def _ensure_keys(self):
        if self._public_key is None or self._secret_key is None:
            self.generate_keys()

    @staticmethod
    def _canonical_bytes(message):
        if isinstance(message, (dict, list)):
            return json.dumps(message, sort_keys=True, separators=(",", ":")).encode("utf-8")
        return str(message).encode("utf-8")

    def sign_message(self, message, device_id="SYSTEM-GATEWAY"):
        """Sign a sensor message using ML-DSA-65."""
        self._ensure_keys()
        t0 = time.perf_counter()

        msg_bytes = self._canonical_bytes(message)
        signature = ml_dsa_65.sign(self._secret_key, msg_bytes)
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 3)

        msg_hash = hashlib.sha256(msg_bytes).hexdigest()
        now = datetime.now(timezone.utc).isoformat()

        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO cryptographic_events (
                    event_type, algorithm, device_id, key_id, status,
                    details, public_key_preview, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "ML_DSA_SIGN",
                    "ML-DSA-65",
                    device_id,
                    self.key_id,
                    "success",
                    f"Signed {len(msg_bytes)}B message in {elapsed_ms} ms (sig={len(signature)}B)",
                    self._public_key[:16].hex() + "...",
                    now,
                ),
            )

        return {
            "algorithm": "ML-DSA-65 (NIST FIPS 204)",
            "key_id": self.key_id,
            "message_sha256": msg_hash,
            "signature": base64.b64encode(signature).decode("ascii"),
            "signature_bytes": len(signature),
            "sign_ms": elapsed_ms,
            "signed_at": now,
        }

    def verify_signature(self, message, signature_b64, device_id="SYSTEM-GATEWAY"):
        """Verify an ML-DSA-65 digital signature against the message."""
        self._ensure_keys()
        t0 = time.perf_counter()
        now = datetime.now(timezone.utc).isoformat()

        msg_bytes = self._canonical_bytes(message)
        msg_hash = hashlib.sha256(msg_bytes).hexdigest()

        try:
            sig_bytes = base64.b64decode(signature_b64)
            ml_dsa_65.verify(self._public_key, msg_bytes, sig_bytes)
            verified = True
            reason = "Signature is valid. Message authenticity and integrity confirmed."
        except Exception as exc:
            verified = False
            reason = f"Signature verification failed ({type(exc).__name__}): message modified or invalid signature."

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 3)

        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO cryptographic_events (
                    event_type, algorithm, device_id, key_id, status,
                    details, public_key_preview, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "ML_DSA_VERIFY",
                    "ML-DSA-65",
                    device_id,
                    self.key_id,
                    "success" if verified else "failed",
                    f"{reason} ({elapsed_ms} ms)",
                    self._public_key[:16].hex() + "...",
                    now,
                ),
            )

        return {
            "verified": verified,
            "algorithm": "ML-DSA-65 (NIST FIPS 204)",
            "key_id": self.key_id,
            "message_sha256": msg_hash,
            "verify_ms": elapsed_ms,
            "reason": reason,
            "verified_at": now,
        }

    def get_status(self):
        """Return safe public metadata about the ML-DSA-65 signing keypair."""
        if self._public_key is None:
            return {
                "status": "not_generated",
                "algorithm": "ML-DSA-65 (NIST FIPS 204)",
            }
        return {
            "status": "active",
            "algorithm": "ML-DSA-65 (NIST FIPS 204)",
            "key_id": self.key_id,
            "public_key_bytes": len(self._public_key),
            "signature_bytes": ml_dsa_65.SIGNATURE_SIZE,
            "public_key_preview": self._public_key[:16].hex() + "...",
            "generated_at": self.generated_at,
        }


signature_manager = DigitalSignatureManager()
