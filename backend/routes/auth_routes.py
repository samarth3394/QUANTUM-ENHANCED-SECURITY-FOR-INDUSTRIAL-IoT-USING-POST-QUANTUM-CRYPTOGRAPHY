"""Authentication routes and bearer token protection."""

from functools import wraps
from flask import Blueprint, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash

from config import Config
from database.database import db_session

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


@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate an admin user and issue a signed session token."""
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400

    with db_session() as conn:
        user = conn.execute(
            "SELECT id, username, password_hash, role FROM admin_users WHERE username = ?",
            (username,),
        ).fetchone()

    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid username or password."}), 401

    token = _serializer.dumps(
        {"user_id": user["id"], "username": user["username"], "role": user["role"]}
    )
    return jsonify(
        {
            "message": "Login successful.",
            "token": token,
            "user": {
                "id": user["id"],
                "username": user["username"],
                "role": user["role"],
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
