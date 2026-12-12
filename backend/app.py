"""
SkillBridge AI - Flask Backend Entry Point.
"""

from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from db import close_db, init_db
from routes.assessments import assessments_bp
from routes.assistant import assistant_bp
from routes.auth import auth_bp
from routes.dashboard import dashboard_bp
from routes.profile import profile_bp
from routes.resume import resume_bp

load_dotenv()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Allow React Vite frontend in development
    CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "https://skillbridgeai-ymp3.vercel.app"
            ]
        }
    },
)

    app.teardown_appcontext(close_db)

    with app.app_context():
        init_db()

    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(resume_bp)
    app.register_blueprint(assessments_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(assistant_bp)

    @app.get("/api/health")
    def health_check():
        return jsonify({"status": "ok", "service": "SkillBridge AI Flask Backend"})

    @app.errorhandler(413)
    def file_too_large(_err):
        return jsonify({"error": "Uploaded file is too large. Maximum allowed size is 5 MB."}), 413

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "Requested API endpoint was not found."}), 404

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
