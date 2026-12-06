"""Controlled local Cyberattack Simulation module for testing PQC + IDS defenses."""

import base64
import uuid
from datetime import datetime, timezone

from database.database import db_session
from modules.digital_signature import signature_manager
from modules.encryption import encrypt_sensor_data
from modules.intrusion_detection import ids_engine

VALID_ATTACK_TYPES = {
    "data_tampering": ("Data Tampering Attack", "critical"),
    "unauthorized_device": ("Unauthorized Device Access", "critical"),
    "invalid_signature": ("Invalid Digital Signature", "critical"),
    "replay_attack": ("Replay Attack", "high"),
    "modified_message": ("Modified Sensor Message", "critical"),
}


class AttackSimulator:
    """Runs controlled local attack simulations against test sensor packets."""

    def __init__(self):
        self._seq_counter = 1000

    def _next_seq(self):
        self._seq_counter += 1
        return self._seq_counter

    def _build_legit_packet(self, device_id="IIOT-TEMP-01", value=45.2):
        seq = self._next_seq()
        msg_id = str(uuid.uuid4())
        ts = datetime.now(timezone.utc).isoformat()
        payload = {
            "device_id": device_id,
            "sensor_type": "Temperature",
            "value": value,
            "unit": "°C",
            "sequence_number": seq,
            "message_id": msg_id,
            "timestamp": ts,
        }
        sig = signature_manager.sign_message(payload, device_id=device_id)
        enc = encrypt_sensor_data(payload, device_id=device_id)
        return {
            "device_id": device_id,
            "sequence_number": seq,
            "message_id": msg_id,
            "timestamp": ts,
            "nonce": enc["nonce"],
            "ciphertext": enc["ciphertext"],
            "signature": sig["signature"],
            "payload": payload,
        }

    def simulate(self, attack_type, target_device_id="IIOT-TEMP-01"):
        """Execute a controlled local attack simulation and log the IDS result."""
        if attack_type not in VALID_ATTACK_TYPES:
            raise ValueError(f"Unsupported attack_type '{attack_type}'.")

        label, severity = VALID_ATTACK_TYPES[attack_type]
        packet = self._build_legit_packet(device_id=target_device_id)

        if attack_type == "data_tampering":
            raw_ct = bytearray(base64.b64decode(packet["ciphertext"]))
            raw_ct[0] ^= 0xFF
            packet["ciphertext"] = base64.b64encode(bytes(raw_ct)).decode("ascii")
            summary = f"Flipped ciphertext byte on packet seq={packet['sequence_number']} for {target_device_id}"

        elif attack_type == "unauthorized_device":
            target_device_id = "ROGUE-DEVICE-99"
            packet["device_id"] = target_device_id
            summary = "Spoofed packet sent from unregistered device ROGUE-DEVICE-99"

        elif attack_type == "invalid_signature":
            raw_sig = bytearray(base64.b64decode(packet["signature"]))
            raw_sig[10] ^= 0xAA
            packet["signature"] = base64.b64encode(bytes(raw_sig)).decode("ascii")
            summary = f"Corrupted ML-DSA-65 signature on packet seq={packet['sequence_number']}"

        elif attack_type == "replay_attack":
            # First send is legitimate and accepted; second send replays identical packet
            first_result = ids_engine.inspect_packet(packet)
            if not first_result["accepted"]:
                raise RuntimeError("Baseline packet unexpectedly rejected before replay test.")
            summary = (
                f"Replayed previously accepted packet message_id={packet['message_id']} "
                f"(seq={packet['sequence_number']})"
            )

        elif attack_type == "modified_message":
            # Attacker alters the sensor value and re-encrypts, keeping old ML-DSA signature
            tampered_payload = dict(packet["payload"], value=999.9)
            re_enc = encrypt_sensor_data(tampered_payload, device_id=target_device_id)
            packet["nonce"] = re_enc["nonce"]
            packet["ciphertext"] = re_enc["ciphertext"]
            summary = (
                f"Altered sensor value 45.2°C -> 999.9°C with original ML-DSA-65 signature "
                f"(seq={packet['sequence_number']})"
            )

        ids_result = ids_engine.inspect_packet(packet)
        detected = not ids_result["accepted"]
        now = datetime.now(timezone.utc).isoformat()

        with db_session() as conn:
            cursor = conn.execute(
                """
                INSERT INTO attack_logs (
                    attack_type, target_device_id, payload_summary,
                    detected, detection_reason, severity, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    label,
                    target_device_id,
                    summary,
                    1 if detected else 0,
                    ids_result["reason"],
                    severity,
                    now,
                ),
            )
            log_id = cursor.lastrowid

        return {
            "log_id": log_id,
            "attack_type": attack_type,
            "attack_label": label,
            "target_device_id": target_device_id,
            "payload_summary": summary,
            "detected": detected,
            "violation_type": ids_result.get("violation_type"),
            "detection_reason": ids_result["reason"],
            "checks": ids_result["checks"],
            "severity": severity,
            "created_at": now,
        }


attack_simulator = AttackSimulator()
