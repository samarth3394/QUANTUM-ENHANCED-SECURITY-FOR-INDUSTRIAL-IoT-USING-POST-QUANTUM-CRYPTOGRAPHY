"""Flask application entry point for Quantum-Enhanced IIoT Security."""

from flask import Flask, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO

from config import Config
from database.models import init_db
from modules.intrusion_detection import ids_engine
from modules.iot_simulator import iot_simulator
from routes.auth_routes import auth_bp
from routes.crypto_routes import crypto_bp
from routes.iot_routes import iot_bp
from routes.performance_routes import performance_bp
from routes.saas_routes import saas_bp
from routes.security_routes import security_bp

socketio = SocketIO(cors_allowed_origins="*")


def create_app():
    """Create and configure the Flask application."""
    app = Flask(__name__)
    app.config["SECRET_KEY"] = Config.SECRET_KEY

    CORS(
        app,
        resources={r"/api/*": {"origins": Config.CORS_ORIGIN}},
        supports_credentials=True,
    )

    init_db()

    app.register_blueprint(auth_bp)
    app.register_blueprint(iot_bp)
    app.register_blueprint(crypto_bp)
    app.register_blueprint(security_bp)
    app.register_blueprint(performance_bp)
    app.register_blueprint(saas_bp)

    @app.route("/", methods=["GET"])
    def index():
        return jsonify(
            {
                "project": "Quantum Enhanced Security for Industrial IoT",
                "status": "running",
                "phase": 2,
            }
        )

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify(
            {
                "status": "ok",
                "backend": "Flask",
                "database": "SQLite initialized",
                "pqc_library": "pqcrypto (ML-KEM-768 / ML-DSA-65)",
            }
        )

    socketio.init_app(app, cors_allowed_origins=Config.CORS_ORIGIN)
    iot_simulator.attach_socketio(socketio)
    ids_engine.attach_socketio(socketio)
    return app


app = create_app()

if __name__ == "__main__":
    socketio.run(
        app,
        host="127.0.0.1",
        port=5000,
        debug=True,
        allow_unsafe_werkzeug=True,
    )
