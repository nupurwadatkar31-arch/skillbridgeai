"""
Authentication API routes: register, login, and current user session lookup.
"""

import json
import re
from flask import Blueprint, g, jsonify, request
from auth_utils import create_auth_token, hash_password, login_required, verify_password
from db import get_db
from services import log_activity, seed_new_student_data, serialize_user_profile, utc_now_iso

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}

    full_name = (data.get("fullName") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    education_level = (data.get("educationLevel") or "").strip()
    college_name = (data.get("collegeName") or "").strip()

    if len(full_name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters."}), 400
    if not EMAIL_PATTERN.match(email):
        return jsonify({"error": "Please provide a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400
    if not education_level or not college_name:
        return jsonify({"error": "Education level and college name are required."}), 400

    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        return jsonify({"error": "An account with this email already exists."}), 409

    default_bio = (
        f"{education_level} student at {college_name} building job-ready technical and "
        "analytical skills."
    )
    default_interests = json.dumps(["Data Analytics", "Python Development", "Career Readiness"])

    cursor = db.execute(
        """
        INSERT INTO users (
            full_name, email, password_hash, education_level, college_name,
            bio, career_interests, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            full_name,
            email,
            hash_password(password),
            education_level,
            college_name,
            default_bio,
            default_interests,
            utc_now_iso(),
        ),
    )
    user_id = cursor.lastrowid
    db.commit()

    seed_new_student_data(user_id, full_name)

    user_row = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    token = create_auth_token(user_id)

    return (
        jsonify(
            {
                "message": "Account created successfully.",
                "token": token,
                "user": serialize_user_profile(user_row),
            }
        ),
        201,
    )


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not EMAIL_PATTERN.match(email) or not password:
        return jsonify({"error": "Please enter a valid email and password."}), 400

    db = get_db()
    user_row = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not user_row or not verify_password(password, user_row["password_hash"]):
        return jsonify({"error": "Invalid email or password."}), 401

    log_activity(user_row["id"], "Signed in to SkillGap AI workspace", "Session")
    db.commit()

    token = create_auth_token(user_row["id"])
    return jsonify(
        {
            "message": "Login successful.",
            "token": token,
            "user": serialize_user_profile(user_row),
        }
    )


@auth_bp.get("/me")
@login_required
def current_user():
    return jsonify({"user": serialize_user_profile(g.current_user)})
