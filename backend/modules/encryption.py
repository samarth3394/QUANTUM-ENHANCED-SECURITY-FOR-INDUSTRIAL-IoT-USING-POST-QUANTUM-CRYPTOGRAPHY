"""Authenticated Encryption using AES-256-GCM with ML-KEM-derived session keys."""

import base64
import json
import os
import time
from datetime import datetime, timezone

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from database.database import db_session
from modules.pqc_key_exchange import pqc_key_manager


def _serialize_payload(payload):
    if isinstance(payload, (dict, list)):
        return json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return str(payload).encode("utf-8")


def encrypt_sensor_data(payload, device_id="SYSTEM-GATEWAY", associated_data=None):
    """Encrypt payload with AES-256-GCM using a fresh 96-bit nonce."""
    t0 = time.perf_counter()
    aes_key, key_id = pqc_key_manager.get_aes_key()
    aesgcm = AESGCM(aes_key)

    nonce = os.urandom(12)  # Unique 96-bit nonce per encryption operation
    plaintext = _serialize_payload(payload)
    aad = associated_data.encode("utf-8") if associated_data else None

    ciphertext_with_tag = aesgcm.encrypt(nonce, plaintext, aad)
    elapsed_ms = round((time.perf_counter() - t0) * 1000, 3)

    # AESGCM appends the 16-byte authentication tag to the end of ciphertext
    tag_bytes = ciphertext_with_tag[-16:]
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
                "AES_256_GCM_ENCRYPT",
                "AES-256-GCM",
                device_id,
                key_id,
                "success",
                f"Encrypted {len(plaintext)}B payload in {elapsed_ms} ms",
                f"nonce:{nonce.hex()[:12]}...",
                now,
            ),
        )

    return {
        "algorithm": "AES-256-GCM",
        "key_id": key_id,
        "nonce": base64.b64encode(nonce).decode("ascii"),
        "ciphertext": base64.b64encode(ciphertext_with_tag).decode("ascii"),
        "auth_tag_hex": tag_bytes.hex(),
        "plaintext_bytes": len(plaintext),
        "ciphertext_bytes": len(ciphertext_with_tag),
        "encrypt_ms": elapsed_ms,
        "encrypted_at": now,
    }


def decrypt_sensor_data(nonce_b64, ciphertext_b64, device_id="SYSTEM-GATEWAY", associated_data=None):
    """Decrypt AES-256-GCM ciphertext and verify its authentication tag."""
    t0 = time.perf_counter()
    aes_key, key_id = pqc_key_manager.get_aes_key()
    aesgcm = AESGCM(aes_key)
    now = datetime.now(timezone.utc).isoformat()

    try:
        nonce = base64.b64decode(nonce_b64)
        ciphertext_with_tag = base64.b64decode(ciphertext_b64)
        aad = associated_data.encode("utf-8") if associated_data else None
        plaintext_bytes = aesgcm.decrypt(nonce, ciphertext_with_tag, aad)
    except (InvalidTag, Exception) as exc:
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO cryptographic_events (
                    event_type, algorithm, device_id, key_id, status,
                    details, public_key_preview, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "AES_256_GCM_DECRYPT",
                    "AES-256-GCM",
                    device_id,
                    key_id,
                    "failed",
                    f"Rejected ciphertext: {type(exc).__name__} (authentication tag mismatch or malformed data)",
                    None,
                    now,
                ),
            )
        return {
            "verified": False,
            "error": "Decryption failed: invalid authentication tag or modified ciphertext.",
            "key_id": key_id,
        }

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 3)
    text = plaintext_bytes.decode("utf-8")
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        parsed = text

    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO cryptographic_events (
                event_type, algorithm, device_id, key_id, status,
                details, public_key_preview, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "AES_256_GCM_DECRYPT",
                "AES-256-GCM",
                device_id,
                key_id,
                "success",
                f"Verified tag and decrypted {len(plaintext_bytes)}B in {elapsed_ms} ms",
                None,
                now,
            ),
        )

    return {
        "verified": True,
        "algorithm": "AES-256-GCM",
        "key_id": key_id,
        "plaintext": parsed,
        "decrypt_ms": elapsed_ms,
        "decrypted_at": now,
    }
