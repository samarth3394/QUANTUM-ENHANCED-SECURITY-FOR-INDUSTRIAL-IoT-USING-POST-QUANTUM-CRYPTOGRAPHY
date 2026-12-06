"""Application configuration loaded from environment variables."""

import os
import secrets
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


class Config:
    """Central configuration for the Flask backend."""

    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    CORS_ORIGIN = os.environ.get("CORS_ORIGIN", "http://localhost:5173")
    DATABASE_PATH = os.path.join(
        BASE_DIR, os.environ.get("DATABASE_PATH", "quantum_iiot.db")
    )
    ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "admin")
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Admin@IIoT2026")
    TOKEN_EXPIRY_SECONDS = int(os.environ.get("TOKEN_EXPIRY_SECONDS", "28800"))
