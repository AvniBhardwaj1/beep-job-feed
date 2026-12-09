"""Small Flask wrapper around the job-feed search function."""
from pathlib import Path

from flask import Flask, jsonify, request

from jobfeed.feed import load, search

ROOT = Path(__file__).resolve().parents[1]
FALSE_VALUES = {"0", "false", "no", "off"}


def last_arg(name):
    """Use the last repeated query value, treating blanks as absent."""
    values = request.args.getlist(name)
    return values[-1].strip() if values else None


def wants_freshers():
    value = last_arg("fresher_only")
    return not value or value.casefold() not in FALSE_VALUES


def create_app():
    app = Flask(__name__)

    @app.after_request
    def cors(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
        return response

    @app.get("/health")
    def health():
        return jsonify(status="ok")

    @app.get("/jobs")
    def jobs():
        try:
            posts = load(ROOT / "data/jobs.json")
            results = search(posts, city=last_arg("city"), role_contains=last_arg("q"), fresher_only=wants_freshers())
            return jsonify(count=len(results), jobs=results)
        except (OSError, ValueError, TypeError):
            return jsonify(count=0, jobs=[])

    return app


app = create_app()
