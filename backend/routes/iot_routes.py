"""IoT device and virtual sensor simulation API routes."""

from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from database.database import db_session
from modules.iot_simulator import iot_simulator
from routes.auth_routes import token_required

iot_bp = Blueprint("iot", __name__, url_prefix="/api")


@iot_bp.route("/devices", methods=["GET"])
@token_required
def get_devices():
    """Return all registered virtual Industrial IoT devices for the user's organization."""
    org_id = request.current_user.get("org_id", 1)
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM iot_devices WHERE org_id = ? ORDER BY id ASC",
            (org_id,),
        ).fetchall()
    return jsonify({"devices": [dict(r) for r in rows]}), 200


@iot_bp.route("/devices", methods=["POST"])
@token_required
def create_device():
    """Provision a new IoT device in the user's organization, enforcing SaaS plan limits."""
    org_id = request.current_user.get("org_id", 1)
    data = request.get_json(silent=True) or {}
    device_id = (data.get("device_id") or "").strip().upper()
    name = (data.get("name") or "").strip()
    sensor_type = (data.get("sensor_type") or "Temperature").strip()
    unit = (data.get("unit") or "°C").strip()

    if not device_id or not name:
        return jsonify({"error": "Device ID and Device Name are required."}), 400

    min_normal = float(data.get("min_normal", 10.0))
    max_normal = float(data.get("max_normal", 80.0))
    min_range = float(data.get("min_range", 0.0))
    max_range = float(data.get("max_range", 120.0))
    now = datetime.now(timezone.utc).isoformat()

    with db_session() as conn:
        org = conn.execute(
            "SELECT device_limit FROM organizations WHERE id = ?", (org_id,)
        ).fetchone()
        count = conn.execute(
            "SELECT COUNT(*) FROM iot_devices WHERE org_id = ?", (org_id,)
        ).fetchone()[0]
        if org and count >= org["device_limit"]:
            return jsonify(
                {
                    "error": f"Device limit ({org['device_limit']}) reached for your plan. Upgrade in Billing & Plans."
                }
            ), 403

        existing = conn.execute(
            "SELECT id FROM iot_devices WHERE device_id = ?", (device_id,)
        ).fetchone()
        if existing:
            return jsonify({"error": f"Device ID '{device_id}' already exists."}), 409

        conn.execute(
            """
            INSERT INTO iot_devices (
                device_id, name, sensor_type, unit,
                min_normal, max_normal, min_range, max_range,
                status, is_authorized, org_id, last_seen, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                device_id,
                name,
                sensor_type,
                unit,
                min_normal,
                max_normal,
                min_range,
                max_range,
                "online",
                1,
                org_id,
                now,
                now,
            ),
        )
        created = conn.execute(
            "SELECT * FROM iot_devices WHERE device_id = ?", (device_id,)
        ).fetchone()

    return jsonify({"message": "Device provisioned successfully.", "device": dict(created)}), 201


@iot_bp.route("/devices/<device_id>/toggle", methods=["POST"])
@token_required
def toggle_device(device_id):
    """Toggle a virtual device between online and offline states."""
    data = request.get_json(silent=True) or {}
    requested_status = data.get("status")
    updated = iot_simulator.toggle_device_status(device_id, requested_status)
    if not updated:
        return jsonify({"error": f"Device '{device_id}' not found."}), 404
    return jsonify({"device": updated}), 200


@iot_bp.route("/sensors", methods=["GET"])
@token_required
def get_sensors():
    """Return recent sensor readings (defaults to latest 50)."""
    limit = min(int(request.args.get("limit", 50)), 200)
    device_id = request.args.get("device_id")

    with db_session() as conn:
        if device_id:
            rows = conn.execute(
                """
                SELECT * FROM sensor_readings
                WHERE device_id = ?
                ORDER BY id DESC LIMIT ?
                """,
                (device_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM sensor_readings ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()

    return jsonify({"readings": [dict(r) for r in rows]}), 200


@iot_bp.route("/simulation/start", methods=["POST"])
@token_required
def start_simulation():
    """Start the virtual IoT sensor simulation."""
    data = request.get_json(silent=True) or {}
    interval = data.get("interval_seconds")
    started = iot_simulator.start(interval_seconds=interval)
    # Generate an immediate batch so the UI gets data right away
    batch = iot_simulator.generate_batch() if started else []
    return jsonify(
        {
            "message": "Simulation started." if started else "Simulation already running.",
            "status": iot_simulator.status(),
            "initial_readings": batch,
        }
    ), 200


@iot_bp.route("/simulation/stop", methods=["POST"])
@token_required
def stop_simulation():
    """Stop the virtual IoT sensor simulation."""
    stopped = iot_simulator.stop()
    return jsonify(
        {
            "message": "Simulation stopped." if stopped else "Simulation was not running.",
            "status": iot_simulator.status(),
        }
    ), 200


@iot_bp.route("/simulation/status", methods=["GET"])
@token_required
def simulation_status():
    """Return current simulation status and device counts."""
    return jsonify({"status": iot_simulator.status()}), 200
