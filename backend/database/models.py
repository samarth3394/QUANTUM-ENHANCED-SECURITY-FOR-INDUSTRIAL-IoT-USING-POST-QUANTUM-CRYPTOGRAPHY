"""SQLite schema initialization and default seed data."""

from datetime import datetime, timezone
from werkzeug.security import generate_password_hash
from config import Config
from database.database import db_session

DEFAULT_DEVICES = [
    {
        "device_id": "IIOT-TEMP-01",
        "name": "Boiler Temperature Sensor",
        "sensor_type": "Temperature",
        "unit": "°C",
        "min_normal": 20.0,
        "max_normal": 75.0,
        "min_range": 10.0,
        "max_range": 110.0,
        "status": "online",
        "is_authorized": 1,
    },
    {
        "device_id": "IIOT-PRES-02",
        "name": "Hydraulic Pressure Sensor",
        "sensor_type": "Pressure",
        "unit": "bar",
        "min_normal": 1.0,
        "max_normal": 8.0,
        "min_range": 0.2,
        "max_range": 12.0,
        "status": "online",
        "is_authorized": 1,
    },
    {
        "device_id": "IIOT-HUMD-03",
        "name": "Cleanroom Humidity Sensor",
        "sensor_type": "Humidity",
        "unit": "%RH",
        "min_normal": 30.0,
        "max_normal": 65.0,
        "min_range": 15.0,
        "max_range": 95.0,
        "status": "online",
        "is_authorized": 1,
    },
    {
        "device_id": "IIOT-VIBR-04",
        "name": "Turbine Vibration Sensor",
        "sensor_type": "Vibration",
        "unit": "mm/s",
        "min_normal": 0.2,
        "max_normal": 4.5,
        "min_range": 0.0,
        "max_range": 10.0,
        "status": "online",
        "is_authorized": 1,
    },
    {
        "device_id": "IIOT-GAS-05",
        "name": "Factory Gas Leak Sensor",
        "sensor_type": "Gas",
        "unit": "ppm",
        "min_normal": 0.0,
        "max_normal": 50.0,
        "min_range": 0.0,
        "max_range": 150.0,
        "status": "online",
        "is_authorized": 1,
    },
]


def _utc_now():
    return datetime.now(timezone.utc).isoformat()


def init_db():
    """Create all required tables and seed initial admin user and IoT devices."""
    with db_session() as conn:
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS admin_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'admin',
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS iot_devices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                sensor_type TEXT NOT NULL,
                unit TEXT NOT NULL,
                min_normal REAL NOT NULL,
                max_normal REAL NOT NULL,
                min_range REAL NOT NULL,
                max_range REAL NOT NULL,
                status TEXT NOT NULL DEFAULT 'online',
                is_authorized INTEGER NOT NULL DEFAULT 1,
                last_seen TEXT,
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS sensor_readings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT NOT NULL,
                sensor_type TEXT NOT NULL,
                value REAL NOT NULL,
                unit TEXT NOT NULL,
                status TEXT NOT NULL,
                sequence_number INTEGER NOT NULL DEFAULT 0,
                message_id TEXT,
                is_encrypted INTEGER NOT NULL DEFAULT 0,
                signature_verified INTEGER NOT NULL DEFAULT 0,
                recorded_at TEXT NOT NULL,
                FOREIGN KEY (device_id) REFERENCES iot_devices (device_id)
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS cryptographic_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                algorithm TEXT NOT NULL,
                device_id TEXT,
                key_id TEXT,
                status TEXT NOT NULL,
                details TEXT,
                public_key_preview TEXT,
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS security_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alert_type TEXT NOT NULL,
                severity TEXT NOT NULL,
                device_id TEXT,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS attack_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attack_type TEXT NOT NULL,
                target_device_id TEXT,
                payload_summary TEXT,
                detected INTEGER NOT NULL DEFAULT 1,
                detection_reason TEXT NOT NULL,
                severity TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS performance_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                algorithm TEXT NOT NULL,
                category TEXT NOT NULL,
                keygen_ms REAL NOT NULL,
                operation_ms REAL NOT NULL,
                verify_or_decrypt_ms REAL NOT NULL,
                public_key_bytes INTEGER NOT NULL,
                ciphertext_or_sig_bytes INTEGER NOT NULL,
                notes TEXT,
                created_at TEXT NOT NULL
            );
            """
        )

        # Seed default admin user if not present
        existing_admin = cursor.execute(
            "SELECT id FROM admin_users WHERE username = ?",
            (Config.ADMIN_USERNAME,),
        ).fetchone()
        if not existing_admin:
            cursor.execute(
                """
                INSERT INTO admin_users (username, password_hash, role, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (
                    Config.ADMIN_USERNAME,
                    generate_password_hash(Config.ADMIN_PASSWORD),
                    "admin",
                    _utc_now(),
                ),
            )

        # Seed the 5 virtual industrial IoT devices if not present
        now = _utc_now()
        for dev in DEFAULT_DEVICES:
            cursor.execute(
                """
                INSERT OR IGNORE INTO iot_devices (
                    device_id, name, sensor_type, unit,
                    min_normal, max_normal, min_range, max_range,
                    status, is_authorized, last_seen, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    dev["device_id"],
                    dev["name"],
                    dev["sensor_type"],
                    dev["unit"],
                    dev["min_normal"],
                    dev["max_normal"],
                    dev["min_range"],
                    dev["max_range"],
                    dev["status"],
                    dev["is_authorized"],
                    now,
                    now,
                ),
            )
