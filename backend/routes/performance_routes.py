"""Performance comparison API routes."""

from flask import Blueprint, jsonify, request

from database.database import db_session
from modules.performance import BENCHMARK_DISCLAIMER, run_benchmarks
from routes.auth_routes import token_required

performance_bp = Blueprint("performance", __name__, url_prefix="/api")


@performance_bp.route("/performance/results", methods=["GET"])
@token_required
def get_performance_results():
    """Return stored cryptographic benchmark results, or run a fresh benchmark."""
    force_run = request.args.get("run", "false").lower() == "true"

    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM performance_results ORDER BY id ASC"
        ).fetchall()

    if force_run or not rows:
        data = run_benchmarks()
        return jsonify(data), 200

    return jsonify(
        {
            "results": [dict(r) for r in rows],
            "measured_at": rows[0]["created_at"],
            "disclaimer": BENCHMARK_DISCLAIMER,
        }
    ), 200
