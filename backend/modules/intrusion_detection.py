"""Intrusion Detection System (IDS) for PQC-secured Industrial IoT messages."""

from datetime import datetime, timezone

from database.database import db_session
from modules.digital_signature import signature_manager
from modules.encryption import decrypt_sensor_data


class IntrusionDetectionSystem:
    """Validates device identity, replay protection, AES-GCM integrity, and ML-DSA signatures."""

    def __init__(self, max_clock_skew_seconds=120):
        self.max_clock_skew_seconds = max_clock_skew_seconds
        self._seen_message_ids = set()
        self._last_sequence = {}
        self._socketio = None

    def attach_socketio(self, socketio):
        self._socketio = socketio

    def _record_alert(self, alert_type, severity, device_id, message):
        now = datetime.now(timezone.utc).isoformat()
        with db_session() as conn:
            cursor = conn.execute(
                """
                INSERT INTO security_alerts (
                    alert_type, severity, device_id, message, status, created_at
                ) VALUES (?, ?, ?, ?, 'open', ?)
                """,
                (alert_type, severity, device_id, message, now),
            )
            alert_id = cursor.lastrowid

        alert = {
            "id": alert_id,
            "alert_type": alert_type,
            "severity": severity,
            "device_id": device_id,
            "message": message,
            "status": "open",
            "created_at": now,
        }
        if self._socketio:
            self._socketio.emit("security_alert", alert)
        return alert

    def inspect_packet(self, packet):
        """Run full multi-layer security verification on an incoming IoT packet."""
        device_id = packet.get("device_id", "UNKNOWN")
        message_id = packet.get("message_id")
        seq = packet.get("sequence_number")
        timestamp_str = packet.get("timestamp")
        nonce = packet.get("nonce")
        ciphertext = packet.get("ciphertext")
        signature = packet.get("signature")

        checks = {
            "device_authorized": False,
            "replay_check_passed": False,
            "aes_gcm_verified": False,
            "ml_dsa_verified": False,
        }

        # 1. Device Identity & Authorization Check
        with db_session() as conn:
            dev = conn.execute(
                "SELECT device_id, is_authorized, status FROM iot_devices WHERE device_id = ?",
                (device_id,),
            ).fetchone()

        if not dev or dev["is_authorized"] != 1:
            reason = f"Unauthorized or unregistered device '{device_id}' attempted transmission."
            alert = self._record_alert("UNAUTHORIZED_DEVICE", "critical", device_id, reason)
            return {
                "accepted": False,
                "violation_type": "UNAUTHORIZED_DEVICE",
                "reason": reason,
                "checks": checks,
                "alert": alert,
            }
        checks["device_authorized"] = True

        # 2. Replay Attack Protection (message_id, sequence_number, timestamp)
        if not message_id or seq is None:
            reason = "Missing message_id or sequence_number for replay protection."
            alert = self._record_alert("REPLAY_ATTACK", "high", device_id, reason)
            return {
                "accepted": False,
                "violation_type": "REPLAY_ATTACK",
                "reason": reason,
                "checks": checks,
                "alert": alert,
            }

        if message_id in self._seen_message_ids or seq <= self._last_sequence.get(device_id, 0):
            reason = (
                f"Replay attack detected for {device_id}: duplicate message_id '{message_id}' "
                f"or stale sequence_number {seq} (last={self._last_sequence.get(device_id, 0)})."
            )
            alert = self._record_alert("REPLAY_ATTACK", "high", device_id, reason)
            return {
                "accepted": False,
                "violation_type": "REPLAY_ATTACK",
                "reason": reason,
                "checks": checks,
                "alert": alert,
            }

        if timestamp_str:
            try:
                pkt_time = datetime.fromisoformat(timestamp_str)
                age = abs((datetime.now(timezone.utc) - pkt_time).total_seconds())
                if age > self.max_clock_skew_seconds:
                    reason = f"Stale packet timestamp for {device_id} (age={round(age, 1)}s)."
                    alert = self._record_alert("REPLAY_ATTACK", "high", device_id, reason)
                    return {
                        "accepted": False,
                        "violation_type": "REPLAY_ATTACK",
                        "reason": reason,
                        "checks": checks,
                        "alert": alert,
                    }
            except ValueError:
                pass

        checks["replay_check_passed"] = True

        # 3. AES-256-GCM Decryption & Authentication Tag Verification
        dec = decrypt_sensor_data(nonce, ciphertext, device_id=device_id)
        if not dec.get("verified"):
            reason = f"AES-256-GCM tag verification failed for {device_id}: ciphertext was tampered."
            alert = self._record_alert("DATA_TAMPERING", "critical", device_id, reason)
            return {
                "accepted": False,
                "violation_type": "DATA_TAMPERING",
                "reason": reason,
                "checks": checks,
                "alert": alert,
            }
        checks["aes_gcm_verified"] = True

        plaintext = dec["plaintext"]

        # 4. ML-DSA-65 Digital Signature Verification
        sig_res = signature_manager.verify_signature(plaintext, signature, device_id=device_id)
        if not sig_res.get("verified"):
            reason = (
                f"ML-DSA-65 signature verification failed for {device_id}: "
                "message was modified or signed with an invalid key."
            )
            alert = self._record_alert("INVALID_SIGNATURE", "critical", device_id, reason)
            return {
                "accepted": False,
                "violation_type": "INVALID_SIGNATURE",
                "reason": reason,
                "checks": checks,
                "alert": alert,
            }
        checks["ml_dsa_verified"] = True

        # Record accepted message_id and sequence_number to prevent future replays
        self._seen_message_ids.add(message_id)
        self._last_sequence[device_id] = seq

        return {
            "accepted": True,
            "violation_type": None,
            "reason": "All PQC, AES-256-GCM, device identity, and replay checks passed.",
            "checks": checks,
            "plaintext": plaintext,
        }


ids_engine = IntrusionDetectionSystem()
