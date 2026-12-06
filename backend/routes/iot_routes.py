"""IoT device and virtual sensor simulation API routes."""

from flask import Blueprint, jsonify, request
from database.database import db_session
from modules.iot_simulator import iot_simulator
from routes.auth_routes import token_required

iot_bp = Blueprint("iot", __name__, url_prefix="/api")


@iot_bp.route("/devices", methods=["GET"])
@token_required
def get_devices():
    """Return all registered virtual Industrial IoT devices."""
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM iot_devices ORDER BY id ASC"
        ).fetchall()
    return jsonify({"devices": [dict(r) for r in rows]}), 200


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
