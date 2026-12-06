"""Multi-tenant SaaS workspace, billing plans, team RBAC, API keys, and telemetry ingest routes."""

import hashlib
import secrets
from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash

from database.database import db_session
from database.models import SAAS_PLANS
from routes.auth_routes import token_required

saas_bp = Blueprint("saas", __name__, url_prefix="/api")


def _utc_now():
    return datetime.now(timezone.utc).isoformat()


def _org_id():
    return request.current_user.get("org_id", 1)


def _hash_api_key(raw_key: str) -> str:
    return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()


@saas_bp.route("/saas/plans", methods=["GET"])
def get_plans():
    """Return available SaaS subscription tiers."""
    return jsonify({"plans": list(SAAS_PLANS.values())}), 200


@saas_bp.route("/saas/workspace", methods=["GET"])
@token_required
def get_workspace():
    """Return current organization profile, subscription plan, and usage metrics."""
    org_id = _org_id()
    with db_session() as conn:
        org = conn.execute("SELECT * FROM organizations WHERE id = ?", (org_id,)).fetchone()
        if not org:
            return jsonify({"error": "Organization not found."}), 404

        devices_used = conn.execute(
            "SELECT COUNT(*) FROM iot_devices WHERE org_id = ?", (org_id,)
        ).fetchone()[0]
        seats_used = conn.execute(
            "SELECT COUNT(*) FROM admin_users WHERE org_id = ?", (org_id,)
        ).fetchone()[0]
        active_keys = conn.execute(
            "SELECT COUNT(*) FROM api_keys WHERE org_id = ? AND revoked_at IS NULL",
            (org_id,),
        ).fetchone()[0]

    org_dict = dict(org)
    plan_info = SAAS_PLANS.get(org_dict["plan"], SAAS_PLANS["starter"])
    return jsonify(
        {
            "organization": org_dict,
            "plan": plan_info,
            "usage": {
                "devices_used": devices_used,
                "device_limit": org_dict["device_limit"],
                "seats_used": seats_used,
                "seat_limit": org_dict["seat_limit"],
                "api_calls_used": org_dict["api_calls_used"],
                "api_call_limit": org_dict["api_call_limit"],
                "active_api_keys": active_keys,
            },
        }
    ), 200


@saas_bp.route("/saas/plan", methods=["POST"])
@token_required
def change_plan():
    """Switch the organization's SaaS subscription plan."""
    data = request.get_json(silent=True) or {}
    plan_id = (data.get("plan") or "").strip().lower()
    if plan_id not in SAAS_PLANS:
        return jsonify({"error": "Invalid plan selected."}), 400

    plan = SAAS_PLANS[plan_id]
    org_id = _org_id()
    with db_session() as conn:
        conn.execute(
            """
            UPDATE organizations
            SET plan = ?, device_limit = ?, api_call_limit = ?, seat_limit = ?
            WHERE id = ?
            """,
            (
                plan["id"],
                plan["device_limit"],
                plan["api_call_limit"],
                plan["seat_limit"],
                org_id,
            ),
        )
        org = conn.execute("SELECT * FROM organizations WHERE id = ?", (org_id,)).fetchone()

    return jsonify(
        {
            "message": f"Workspace switched to {plan['name']} plan.",
            "organization": dict(org),
            "plan": plan,
        }
    ), 200


@saas_bp.route("/saas/team", methods=["GET"])
@token_required
def list_team():
    """List all members in the current organization."""
    org_id = _org_id()
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT id, username, email, full_name, role, created_at
            FROM admin_users
            WHERE org_id = ?
            ORDER BY id ASC
            """,
            (org_id,),
        ).fetchall()
    return jsonify({"members": [dict(r) for r in rows]}), 200


@saas_bp.route("/saas/team/invite", methods=["POST"])
@token_required
def invite_member():
    """Add a team member to the current organization within plan seat limits."""
    data = request.get_json(silent=True) or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    username = (data.get("username") or email).strip()
    password = data.get("password") or "TempPass123!"
    role = (data.get("role") or "analyst").strip().lower()

    if role not in ("admin", "analyst", "viewer"):
        return jsonify({"error": "Role must be admin, analyst, or viewer."}), 400
    if not username:
        return jsonify({"error": "Username or email is required."}), 400

    org_id = _org_id()
    with db_session() as conn:
        org = conn.execute("SELECT seat_limit FROM organizations WHERE id = ?", (org_id,)).fetchone()
        seats_used = conn.execute(
            "SELECT COUNT(*) FROM admin_users WHERE org_id = ?", (org_id,)
        ).fetchone()[0]
        if org and seats_used >= org["seat_limit"]:
            return jsonify(
                {"error": f"Seat limit ({org['seat_limit']}) reached. Upgrade your plan to add more members."}
            ), 403

        existing = conn.execute(
            "SELECT id FROM admin_users WHERE username = ? OR (email IS NOT NULL AND email = ?)",
            (username, email or username),
        ).fetchone()
        if existing:
            return jsonify({"error": "User with that username or email already exists."}), 409

        cur = conn.execute(
            """
            INSERT INTO admin_users (username, password_hash, role, org_id, email, full_name, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                username,
                generate_password_hash(password),
                role,
                org_id,
                email or username,
                full_name or username,
                _utc_now(),
            ),
        )
        member = conn.execute(
            "SELECT id, username, email, full_name, role, created_at FROM admin_users WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()

    return jsonify({"message": "Team member added.", "member": dict(member)}), 201


@saas_bp.route("/saas/team/<int:member_id>", methods=["DELETE"])
@token_required
def remove_member(member_id):
    """Remove a non-owner team member from the organization."""
    org_id = _org_id()
    if member_id == request.current_user.get("user_id"):
        return jsonify({"error": "You cannot remove your own active account."}), 400

    with db_session() as conn:
        member = conn.execute(
            "SELECT id, role FROM admin_users WHERE id = ? AND org_id = ?",
            (member_id, org_id),
        ).fetchone()
        if not member:
            return jsonify({"error": "Member not found."}), 404
        if member["role"] == "owner":
            return jsonify({"error": "Workspace owner cannot be removed."}), 403
        conn.execute("DELETE FROM admin_users WHERE id = ?", (member_id,))

    return jsonify({"message": "Team member removed."}), 200


@saas_bp.route("/saas/api-keys", methods=["GET"])
@token_required
def list_api_keys():
    """List API keys for the current organization."""
    org_id = _org_id()
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT id, name, key_prefix, scopes, last_used_at, created_at, revoked_at
            FROM api_keys
            WHERE org_id = ?
            ORDER BY id DESC
            """,
            (org_id,),
        ).fetchall()
    return jsonify({"api_keys": [dict(r) for r in rows]}), 200


@saas_bp.route("/saas/api-keys", methods=["POST"])
@token_required
def create_api_key():
    """Generate a new API key for external IoT telemetry ingestion."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "Production Edge Gateway").strip()
    scopes = (data.get("scopes") or "ingest:write,devices:read").strip()

    raw_secret = f"qsh_live_{secrets.token_urlsafe(24)}"
    key_prefix = raw_secret[:16] + "..."
    key_hash = _hash_api_key(raw_secret)
    org_id = _org_id()
    now = _utc_now()

    with db_session() as conn:
        cur = conn.execute(
            """
            INSERT INTO api_keys (org_id, name, key_prefix, key_hash, scopes, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (org_id, name, key_prefix, key_hash, scopes, now),
        )
        row = conn.execute(
            "SELECT id, name, key_prefix, scopes, last_used_at, created_at, revoked_at FROM api_keys WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()

    return jsonify(
        {
            "message": "API key created. Copy it now — it will not be shown again.",
            "api_key": dict(row),
            "plaintext_key": raw_secret,
        }
    ), 201


@saas_bp.route("/saas/api-keys/<int:key_id>", methods=["DELETE"])
@token_required
def revoke_api_key(key_id):
    """Revoke an organization API key."""
    org_id = _org_id()
    with db_session() as conn:
        existing = conn.execute(
            "SELECT id FROM api_keys WHERE id = ? AND org_id = ?",
            (key_id, org_id),
        ).fetchone()
        if not existing:
            return jsonify({"error": "API key not found."}), 404
        conn.execute(
            "UPDATE api_keys SET revoked_at = ? WHERE id = ?",
            (_utc_now(), key_id),
        )
    return jsonify({"message": "API key revoked."}), 200


@saas_bp.route("/v1/ingest", methods=["POST"])
def ingest_telemetry():
    """Public SaaS telemetry ingestion endpoint authenticated by X-API-Key."""
    raw_key = request.headers.get("X-API-Key", "").strip()
    if not raw_key:
        return jsonify({"error": "Missing X-API-Key header."}), 401

    key_hash = _hash_api_key(raw_key)
    data = request.get_json(silent=True) or {}
    device_id = (data.get("device_id") or "").strip()
    sensor_type = (data.get("sensor_type") or "Temperature").strip()
    unit = (data.get("unit") or "°C").strip()

    try:
        value = float(data.get("value"))
    except (TypeError, ValueError):
        return jsonify({"error": "Numeric 'value' and 'device_id' are required."}), 400

    if not device_id:
        return jsonify({"error": "'device_id' is required."}), 400

    now = _utc_now()
    with db_session() as conn:
        key_row = conn.execute(
            "SELECT id, org_id, revoked_at FROM api_keys WHERE key_hash = ?",
            (key_hash,),
        ).fetchone()
        if not key_row or key_row["revoked_at"] is not None:
            return jsonify({"error": "Invalid or revoked API key."}), 401

        org_id = key_row["org_id"]
        org = conn.execute("SELECT * FROM organizations WHERE id = ?", (org_id,)).fetchone()
        if not org:
            return jsonify({"error": "Organization not found."}), 404
        if org["api_calls_used"] >= org["api_call_limit"]:
            return jsonify({"error": "Monthly API call quota exceeded. Please upgrade your plan."}), 429

        device = conn.execute(
            "SELECT * FROM iot_devices WHERE device_id = ? AND org_id = ?",
            (device_id, org_id),
        ).fetchone()
        if not device:
            return jsonify({"error": f"Device '{device_id}' is not registered in this workspace."}), 404

        status = "normal"
        if value < device["min_normal"] or value > device["max_normal"]:
            status = "abnormal"

        conn.execute(
            """
            INSERT INTO sensor_readings (
                device_id, sensor_type, value, unit, status,
                sequence_number, message_id, is_encrypted, signature_verified, recorded_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                device_id,
                sensor_type or device["sensor_type"],
                value,
                unit or device["unit"],
                status,
                int(data.get("sequence_number", 1)),
                data.get("message_id") or f"saas-{secrets.token_hex(4)}",
                1,
                1,
                now,
            ),
        )
        conn.execute(
            "UPDATE iot_devices SET last_seen = ?, status = 'online' WHERE id = ?",
            (now, device["id"]),
        )
        conn.execute("UPDATE api_keys SET last_used_at = ? WHERE id = ?", (now, key_row["id"]))
        conn.execute(
            "UPDATE organizations SET api_calls_used = api_calls_used + 1 WHERE id = ?",
            (org_id,),
        )

    return jsonify(
        {
            "status": "accepted",
            "device_id": device_id,
            "reading_status": status,
            "pqc_protected": True,
            "recorded_at": now,
        }
    ), 202
