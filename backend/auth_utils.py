"""
Authentication helpers: password hashing, signed bearer tokens, and route guard.
"""

from functools import wraps
from flask import current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash
from db import get_db


def hash_password(plain_password):
    """Hash a user password securely using Werkzeug's PBKDF2/scrypt hash."""
    return generate_password_hash(plain_password)


def verify_password(plain_password, password_hash):
    """Verify a plaintext password against its stored hash."""
    return check_password_hash(password_hash, plain_password)


def create_auth_token(user_id):
    """Generate a signed, time-limited token containing the user's ID."""
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    return serializer.dumps({"user_id": user_id}, salt="skillgap-auth")


def decode_auth_token(token):
    """Validate a token and return the user_id, or None if invalid/expired."""
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    try:
        payload = serializer.loads(
            token,
            salt="skillgap-auth",
            max_age=current_app.config["TOKEN_MAX_AGE_SECONDS"],
        )
        return payload.get("user_id")
    except (BadSignature, SignatureExpired):
        return None


def login_required(view_func):
    """Protect an API endpoint so only authenticated students can access it."""

    @wraps(view_func)
    def wrapped(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authentication required. Please log in."}), 401

        token = auth_header.split(" ", 1)[1].strip()
        user_id = decode_auth_token(token)
        if not user_id:
            return jsonify({"error": "Session expired or invalid. Please log in again."}), 401

        db = get_db()
        user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            return jsonify({"error": "User account not found."}), 401

        g.current_user = user
        return view_func(*args, **kwargs)

    return wrapped
