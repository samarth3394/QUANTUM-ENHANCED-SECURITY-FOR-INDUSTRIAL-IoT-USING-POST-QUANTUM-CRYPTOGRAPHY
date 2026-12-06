"""SQLite schema initialization and default seed data."""

from datetime import datetime, timezone
from werkzeug.security import generate_password_hash
from config import Config
from database.database import db_session

SAAS_PLANS = {
    "starter": {
        "id": "starter",
        "name": "Starter",
        "price_monthly": 0,
        "device_limit": 5,
        "api_call_limit": 10000,
        "seat_limit": 2,
        "description": "For developers & pilots testing Post-Quantum IoT telemetry.",
        "features": [
            "Up to 5 IoT devices",
            "10,000 PQC API calls / month",
            "ML-KEM-768 + AES-256-GCM",
            "2 team seats",
        ],
    },
    "pro": {
        "id": "pro",
        "name": "Pro",
        "price_monthly": 49,
        "device_limit": 50,
        "api_call_limit": 250000,
        "seat_limit": 10,
        "description": "For growing industrial teams securing production fleets.",
        "features": [
            "Up to 50 IoT devices",
            "250,000 PQC API calls / month",
            "ML-DSA-65 Signatures & IDS",
            "10 team seats + API Keys",
        ],
    },
    "enterprise": {
        "id": "enterprise",
        "name": "Enterprise",
        "price_monthly": 199,
        "device_limit": 1000,
        "api_call_limit": 5000000,
        "seat_limit": 100,
        "description": "Dedicated quantum-safe infrastructure for critical IIoT.",
        "features": [
            "Up to 1,000 IoT devices",
            "5,000,000 PQC API calls / month",
            "Unlimited API keys & RBAC",
            "Priority SLA & Audit Exports",
        ],
    },
}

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


def _ensure_column(cursor, table, column, definition):
    """Safely add a column to an existing SQLite table if missing."""
    cols = [row[1] for row in cursor.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in cols:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def init_db():
    """Create all required tables and seed initial organization, admin user, and IoT devices."""
    with db_session() as conn:
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS organizations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                slug TEXT UNIQUE NOT NULL,
                plan TEXT NOT NULL DEFAULT 'starter',
                status TEXT NOT NULL DEFAULT 'active',
                device_limit INTEGER NOT NULL DEFAULT 5,
                api_call_limit INTEGER NOT NULL DEFAULT 10000,
                api_calls_used INTEGER NOT NULL DEFAULT 0,
                seat_limit INTEGER NOT NULL DEFAULT 2,
                created_at TEXT NOT NULL
            );
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS api_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                org_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                key_prefix TEXT NOT NULL,
                key_hash TEXT UNIQUE NOT NULL,
                scopes TEXT NOT NULL DEFAULT 'ingest:write,devices:read',
                last_used_at TEXT,
                created_at TEXT NOT NULL,
                revoked_at TEXT,
                FOREIGN KEY (org_id) REFERENCES organizations (id)
            );
            """
        )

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

        _ensure_column(cursor, "admin_users", "org_id", "INTEGER NOT NULL DEFAULT 1")
        _ensure_column(cursor, "admin_users", "email", "TEXT")
        _ensure_column(cursor, "admin_users", "full_name", "TEXT")
        _ensure_column(cursor, "iot_devices", "org_id", "INTEGER NOT NULL DEFAULT 1")

        # Seed default organization if not present
        existing_org = cursor.execute(
            "SELECT id FROM organizations WHERE id = 1"
        ).fetchone()
        if not existing_org:
            pro_plan = SAAS_PLANS["pro"]
            cursor.execute(
                """
                INSERT INTO organizations (
                    id, name, slug, plan, status,
                    device_limit, api_call_limit, api_calls_used, seat_limit, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    1,
                    "QuantumShield Demo Org",
                    "quantumshield-demo",
                    "pro",
                    "active",
                    pro_plan["device_limit"],
                    pro_plan["api_call_limit"],
                    0,
                    pro_plan["seat_limit"],
                    _utc_now(),
                ),
            )

        # Seed default admin user if not present
        existing_admin = cursor.execute(
            "SELECT id FROM admin_users WHERE username = ?",
            (Config.ADMIN_USERNAME,),
        ).fetchone()
        if not existing_admin:
            cursor.execute(
                """
                INSERT INTO admin_users (username, password_hash, role, org_id, email, full_name, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    Config.ADMIN_USERNAME,
                    generate_password_hash(Config.ADMIN_PASSWORD),
                    "owner",
                    1,
                    "admin@quantumshield.io",
                    "Workspace Owner",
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
