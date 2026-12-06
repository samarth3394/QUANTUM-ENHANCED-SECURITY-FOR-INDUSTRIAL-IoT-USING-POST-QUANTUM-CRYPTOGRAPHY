"""Authentication routes and bearer token protection."""

import re
from datetime import datetime, timezone
from functools import wraps
from flask import Blueprint, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from config import Config
from database.database import db_session
from database.models import SAAS_PLANS

auth_bp = Blueprint("auth", __name__, url_prefix="/api")

_serializer = URLSafeTimedSerializer(Config.SECRET_KEY, salt="iiot-admin-auth")
_revoked_tokens = set()


def _extract_bearer_token():
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip()
    return None


def token_required(fn):
    """Decorator that enforces a valid, non-revoked admin bearer token."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        if not token:
            return jsonify({"error": "Authentication token is required."}), 401
        if token in _revoked_tokens:
            return jsonify({"error": "Session has been logged out."}), 401

        try:
            payload = _serializer.loads(token, max_age=Config.TOKEN_EXPIRY_SECONDS)
        except SignatureExpired:
            return jsonify({"error": "Session expired. Please log in again."}), 401
        except BadSignature:
            return jsonify({"error": "Invalid authentication token."}), 401

        request.current_user = payload
        return fn(*args, **kwargs)

    return wrapper


@auth_bp.route("/signup", methods=["POST"])
def signup():
    """Register a new SaaS organization and workspace owner account."""
    data = request.get_json(silent=True) or {}
    org_name = (data.get("org_name") or "").strip()
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    username = (data.get("username") or email).strip()
    password = data.get("password") or ""
    plan_id = (data.get("plan") or "starter").strip().lower()

    if plan_id not in SAAS_PLANS:
        plan_id = "starter"
    plan = SAAS_PLANS[plan_id]

    if not org_name or not username or not password:
        return jsonify({"error": "Organization name, username/email, and password are required."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    base_slug = re.sub(r"[^a-z0-9]+", "-", org_name.lower()).strip("-") or "workspace"
    now = datetime.now(timezone.utc).isoformat()

    with db_session() as conn:
        existing_user = conn.execute(
            "SELECT id FROM admin_users WHERE username = ? OR (email IS NOT NULL AND email = ?)",
            (username, email or username),
        ).fetchone()
        if existing_user:
            return jsonify({"error": "An account with that username or email already exists."}), 409

        slug = base_slug
        suffix = 1
        while conn.execute("SELECT id FROM organizations WHERE slug = ?", (slug,)).fetchone():
            suffix += 1
            slug = f"{base_slug}-{suffix}"

        cur = conn.execute(
            """
            INSERT INTO organizations (
                name, slug, plan, status,
                device_limit, api_call_limit, api_calls_used, seat_limit, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                org_name,
                slug,
                plan["id"],
                "active",
                plan["device_limit"],
                plan["api_call_limit"],
                0,
                plan["seat_limit"],
                now,
            ),
        )
        org_id = cur.lastrowid

        user_cur = conn.execute(
            """
            INSERT INTO admin_users (username, password_hash, role, org_id, email, full_name, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                username,
                generate_password_hash(password),
                "owner",
                org_id,
                email or username,
                full_name or username,
                now,
            ),
        )
        user_id = user_cur.lastrowid

    token = _serializer.dumps(
        {
            "user_id": user_id,
            "username": username,
            "role": "owner",
            "org_id": org_id,
        }
    )
    return jsonify(
        {
            "message": "Workspace created successfully.",
            "token": token,
            "user": {
                "id": user_id,
                "username": username,
                "email": email or username,
                "full_name": full_name or username,
                "role": "owner",
                "org_id": org_id,
                "org_name": org_name,
                "plan": plan["id"],
            },
        }
    ), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate a user and issue a signed multi-tenant session token."""
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400

    with db_session() as conn:
        user = conn.execute(
            """
            SELECT u.id, u.username, u.password_hash, u.role, u.org_id, u.email, u.full_name,
                   o.name AS org_name, o.plan AS plan
            FROM admin_users u
            LEFT JOIN organizations o ON o.id = u.org_id
            WHERE u.username = ? OR (u.email IS NOT NULL AND u.email = ?)
            """,
            (username, username.lower()),
        ).fetchone()

    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid username or password."}), 401

    org_id = user["org_id"] or 1
    token = _serializer.dumps(
        {
            "user_id": user["id"],
            "username": user["username"],
            "role": user["role"],
            "org_id": org_id,
        }
    )
    return jsonify(
        {
            "message": "Login successful.",
            "token": token,
            "user": {
                "id": user["id"],
                "username": user["username"],
                "email": user["email"],
                "full_name": user["full_name"] or user["username"],
                "role": user["role"],
                "org_id": org_id,
                "org_name": user["org_name"] or "QuantumShield Demo Org",
                "plan": user["plan"] or "pro",
            },
        }
    ), 200


@auth_bp.route("/logout", methods=["POST"])
@token_required
def logout():
    """Revoke the current bearer token."""
    token = _extract_bearer_token()
    if token:
        _revoked_tokens.add(token)
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.route("/auth/me", methods=["GET"])
@token_required
def current_user():
    """Return the authenticated admin user's profile."""
    return jsonify({"user": request.current_user}), 200
