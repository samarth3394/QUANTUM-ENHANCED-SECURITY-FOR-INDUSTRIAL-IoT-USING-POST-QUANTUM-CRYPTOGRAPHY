"""Cryptography API routes for ML-KEM, AES-256-GCM, and ML-DSA."""

from flask import Blueprint, jsonify, request

from database.database import db_session
from modules.digital_signature import signature_manager
from modules.encryption import decrypt_sensor_data, encrypt_sensor_data
from modules.pqc_key_exchange import pqc_key_manager
from routes.auth_routes import token_required

crypto_bp = Blueprint("crypto", __name__, url_prefix="/api")


@crypto_bp.route("/pqc/key-exchange", methods=["POST"])
@token_required
def pqc_key_exchange():
    """Perform ML-KEM-768 key exchange and HKDF-SHA256 AES key derivation."""
    data = request.get_json(silent=True) or {}
    device_id = data.get("device_id", "SYSTEM-GATEWAY")
    result = pqc_key_manager.establish_session_key(device_id=device_id)
    return jsonify(result), 200


@crypto_bp.route("/pqc/status", methods=["GET"])
@token_required
def pqc_status():
    """Return status of active ML-KEM and ML-DSA keys."""
    return jsonify(
        {
            "kem": pqc_key_manager.get_status(),
            "signature": signature_manager.get_status(),
        }
    ), 200


@crypto_bp.route("/encryption/encrypt", methods=["POST"])
@token_required
def encrypt_data():
    """Encrypt sensor data using AES-256-GCM."""
    data = request.get_json(silent=True) or {}
    payload = data.get("payload")
    if payload is None or payload == "":
        return jsonify({"error": "Field 'payload' is required."}), 400

    device_id = data.get("device_id", "SYSTEM-GATEWAY")
    associated_data = data.get("associated_data")
    result = encrypt_sensor_data(payload, device_id=device_id, associated_data=associated_data)
    return jsonify(result), 200


@crypto_bp.route("/encryption/decrypt", methods=["POST"])
@token_required
def decrypt_data():
    """Decrypt AES-256-GCM ciphertext and verify authentication tag."""
    data = request.get_json(silent=True) or {}
    nonce = data.get("nonce")
    ciphertext = data.get("ciphertext")
    if not nonce or not ciphertext:
        return jsonify({"error": "Fields 'nonce' and 'ciphertext' are required."}), 400

    device_id = data.get("device_id", "SYSTEM-GATEWAY")
    associated_data = data.get("associated_data")
    result = decrypt_sensor_data(nonce, ciphertext, device_id=device_id, associated_data=associated_data)
    status_code = 200 if result.get("verified") else 400
    return jsonify(result), status_code


@crypto_bp.route("/signature/sign", methods=["POST"])
@token_required
def sign_data():
    """Sign a sensor message using ML-DSA-65."""
    data = request.get_json(silent=True) or {}
    message = data.get("message")
    if message is None or message == "":
        return jsonify({"error": "Field 'message' is required."}), 400

    device_id = data.get("device_id", "SYSTEM-GATEWAY")
    result = signature_manager.sign_message(message, device_id=device_id)
    return jsonify(result), 200


@crypto_bp.route("/signature/verify", methods=["POST"])
@token_required
def verify_data():
    """Verify an ML-DSA-65 digital signature."""
    data = request.get_json(silent=True) or {}
    message = data.get("message")
    signature = data.get("signature")
    if message is None or not signature:
        return jsonify({"error": "Fields 'message' and 'signature' are required."}), 400

    device_id = data.get("device_id", "SYSTEM-GATEWAY")
    result = signature_manager.verify_signature(message, signature, device_id=device_id)
    status_code = 200 if result.get("verified") else 400
    return jsonify(result), status_code


@crypto_bp.route("/crypto/events", methods=["GET"])
@token_required
def get_crypto_events():
    """Return recent cryptographic audit events (no private/secret keys)."""
    limit = min(int(request.args.get("limit", 30)), 100)
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM cryptographic_events ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return jsonify({"events": [dict(r) for r in rows]}), 200
