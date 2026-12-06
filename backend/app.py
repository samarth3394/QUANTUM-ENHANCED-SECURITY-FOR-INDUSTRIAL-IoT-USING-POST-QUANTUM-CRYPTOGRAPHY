"""Basic Flask entry point for Phase 1 environment verification."""

from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})


@app.route("/", methods=["GET"])
def index():
    """Return basic service status."""
    return jsonify(
        {
            "project": "Quantum Enhanced Security for Industrial IoT",
            "status": "running",
            "phase": 1,
        }
    )


@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint for frontend-backend connectivity test."""
    return jsonify(
        {
            "status": "ok",
            "backend": "Flask",
            "pqc_library": "pqcrypto (ML-KEM-768 / ML-DSA-65)",
        }
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
