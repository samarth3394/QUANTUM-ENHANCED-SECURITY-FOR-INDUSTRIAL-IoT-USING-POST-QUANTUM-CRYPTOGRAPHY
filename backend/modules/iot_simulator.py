"""Virtual Industrial IoT Sensor Simulator (software-only, no physical hardware)."""

import random
import threading
import time
import uuid
from datetime import datetime, timezone

from database.database import db_session


class IoTSimulator:
    """Simulates five industrial IoT sensors generating real-time readings."""

    def __init__(self, interval_seconds=2.0):
        self.interval_seconds = interval_seconds
        self._running = False
        self._thread = None
        self._lock = threading.Lock()
        self._sequence_counters = {}
        self._last_values = {}
        self._socketio = None

    def attach_socketio(self, socketio):
        """Attach Flask-SocketIO instance for real-time dashboard broadcasts."""
        self._socketio = socketio

    def is_running(self):
        with self._lock:
            return self._running

    def start(self, interval_seconds=None):
        """Start the background sensor simulation loop."""
        with self._lock:
            if interval_seconds is not None and interval_seconds >= 0.5:
                self.interval_seconds = float(interval_seconds)
            if self._running:
                return False
            self._running = True
            self._thread = threading.Thread(target=self._run_loop, daemon=True)
            self._thread.start()
            return True

    def stop(self):
        """Stop the background sensor simulation loop."""
        with self._lock:
            if not self._running:
                return False
            self._running = False
            return True

    def status(self):
        """Return current simulator state and online/offline device counts."""
        with db_session() as conn:
            rows = conn.execute(
                "SELECT status, COUNT(*) AS cnt FROM iot_devices GROUP BY status"
            ).fetchall()
        counts = {r["status"]: r["cnt"] for r in rows}
        return {
            "running": self.is_running(),
            "interval_seconds": self.interval_seconds,
            "online_devices": counts.get("online", 0),
            "offline_devices": counts.get("offline", 0),
        }

    def toggle_device_status(self, device_id, new_status=None):
        """Toggle or explicitly set a virtual device's online/offline status."""
        with db_session() as conn:
            row = conn.execute(
                "SELECT device_id, status FROM iot_devices WHERE device_id = ?",
                (device_id,),
            ).fetchone()
            if not row:
                return None

            target = (
                new_status
                if new_status in ("online", "offline")
                else ("offline" if row["status"] == "online" else "online")
            )
            now = datetime.now(timezone.utc).isoformat()
            conn.execute(
                "UPDATE iot_devices SET status = ?, last_seen = ? WHERE device_id = ?",
                (target, now, device_id),
            )
            updated = conn.execute(
                "SELECT * FROM iot_devices WHERE device_id = ?", (device_id,)
            ).fetchone()
        return dict(updated)

    def _next_value(self, device):
        """Generate a realistic reading, with ~15% chance of an abnormal spike."""
        dev_id = device["device_id"]
        min_n, max_n = device["min_normal"], device["max_normal"]
        min_r, max_r = device["min_range"], device["max_range"]

        if random.random() < 0.15:
            # Generate an abnormal reading outside normal operating bounds
            if random.random() < 0.5 and min_r < min_n:
                val = random.uniform(min_r, min_n - 0.1)
            else:
                val = random.uniform(max_n + 0.1, max_r)
        else:
            prev = self._last_values.get(dev_id, (min_n + max_n) / 2.0)
            span = (max_n - min_n) * 0.15
            val = prev + random.uniform(-span, span)
            val = max(min_n, min(max_n, val))

        val = round(val, 2)
        self._last_values[dev_id] = val
        is_normal = min_n <= val <= max_n
        return val, ("normal" if is_normal else "abnormal")

    def generate_batch(self):
        """Generate and store one reading per online authorized virtual device."""
        now = datetime.now(timezone.utc).isoformat()
        generated = []

        with db_session() as conn:
            devices = conn.execute(
                "SELECT * FROM iot_devices WHERE status = 'online' AND is_authorized = 1"
            ).fetchall()

            for dev in devices:
                dev_id = dev["device_id"]
                seq = self._sequence_counters.get(dev_id, 0) + 1
                self._sequence_counters[dev_id] = seq
                msg_id = str(uuid.uuid4())
                value, reading_status = self._next_value(dev)

                conn.execute(
                    """
                    INSERT INTO sensor_readings (
                        device_id, sensor_type, value, unit, status,
                        sequence_number, message_id, is_encrypted,
                        signature_verified, recorded_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
                    """,
                    (
                        dev_id,
                        dev["sensor_type"],
                        value,
                        dev["unit"],
                        reading_status,
                        seq,
                        msg_id,
                        now,
                    ),
                )
                conn.execute(
                    "UPDATE iot_devices SET last_seen = ? WHERE device_id = ?",
                    (now, dev_id),
                )

                if reading_status == "abnormal":
                    conn.execute(
                        """
                        INSERT INTO security_alerts (
                            alert_type, severity, device_id, message, status, created_at
                        ) VALUES (?, ?, ?, ?, 'open', ?)
                        """,
                        (
                            "ABNORMAL_SENSOR_VALUE",
                            "medium",
                            dev_id,
                            f"{dev['name']} reported abnormal {dev['sensor_type']} value: {value} {dev['unit']} (normal: {dev['min_normal']}–{dev['max_normal']} {dev['unit']})",
                            now,
                        ),
                    )

                generated.append(
                    {
                        "device_id": dev_id,
                        "name": dev["name"],
                        "sensor_type": dev["sensor_type"],
                        "value": value,
                        "unit": dev["unit"],
                        "status": reading_status,
                        "sequence_number": seq,
                        "message_id": msg_id,
                        "recorded_at": now,
                    }
                )

        if self._socketio and generated:
            self._socketio.emit("sensor_update", {"readings": generated})

        return generated

    def _run_loop(self):
        while self.is_running():
            try:
                self.generate_batch()
            except Exception:
                pass
            time.sleep(self.interval_seconds)


iot_simulator = IoTSimulator()
