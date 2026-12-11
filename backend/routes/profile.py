"""
Student Profile and Settings API routes.
"""

import json
from flask import Blueprint, g, jsonify, request
from auth_utils import login_required
from db import get_db
from services import log_activity, serialize_user_profile

profile_bp = Blueprint("profile", __name__, url_prefix="/api")


def score_to_level(score):
    if score >= 80:
        return "Strong"
    if score >= 60:
        return "Intermediate"
    return "Beginner"


@profile_bp.get("/profile")
@login_required
def get_profile():
    return jsonify({"profile": serialize_user_profile(g.current_user)})


@profile_bp.put("/profile")
@login_required
def update_profile():
    data = request.get_json(silent=True) or {}
    user_id = g.current_user["id"]
    db = get_db()

    full_name = (data.get("fullName") or g.current_user["full_name"]).strip()
    education_level = (data.get("educationLevel") or g.current_user["education_level"]).strip()
    college_name = (data.get("collegeName") or g.current_user["college_name"]).strip()
    major = (data.get("major") or g.current_user["major"]).strip()
    graduation_year = str(data.get("graduationYear") or g.current_user["graduation_year"]).strip()
    location = (data.get("location") or g.current_user["location"]).strip()
    target_role = (data.get("targetRole") or g.current_user["target_role"]).strip()
    bio = (data.get("bio") if data.get("bio") is not None else g.current_user["bio"]).strip()
    interests = data.get("careerInterests")
    interests_json = (
        json.dumps(interests)
        if isinstance(interests, list)
        else g.current_user["career_interests"]
    )

    db.execute(
        """
        UPDATE users
        SET full_name = ?, education_level = ?, college_name = ?, major = ?,
            graduation_year = ?, location = ?, target_role = ?, bio = ?, career_interests = ?
        WHERE id = ?
        """,
        (
            full_name,
            education_level,
            college_name,
            major,
            graduation_year,
            location,
            target_role,
            bio,
            interests_json,
            user_id,
        ),
    )

    log_activity(user_id, f"Updated profile and target role ({target_role})", "My Profile")
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify({"message": "Profile saved to database.", "profile": serialize_user_profile(updated)})


@profile_bp.post("/profile/skills")
@login_required
def add_or_update_skill():
    data = request.get_json(silent=True) or {}
    skill_name = (data.get("name") or "").strip()
    if not skill_name:
        return jsonify({"error": "Skill name is required."}), 400

    score = int(data.get("score", 60))
    score = max(10, min(100, score))
    level = (data.get("level") or score_to_level(score)).strip()

    user_id = g.current_user["id"]
    db = get_db()
    db.execute(
        """
        INSERT INTO user_skills (user_id, skill_name, level, score, source)
        VALUES (?, ?, ?, ?, 'profile')
        ON CONFLICT(user_id, skill_name) DO UPDATE SET
            level = excluded.level,
            score = excluded.score,
            source = 'profile'
        """,
        (user_id, skill_name, level, score),
    )
    log_activity(user_id, f"Added or updated skill: {skill_name}", "My Profile")
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify({"profile": serialize_user_profile(updated)})


@profile_bp.delete("/profile/skills/<path:skill_name>")
@login_required
def delete_skill(skill_name):
    user_id = g.current_user["id"]
    db = get_db()
    db.execute(
        "DELETE FROM user_skills WHERE user_id = ? AND skill_name = ?",
        (user_id, skill_name),
    )
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify({"profile": serialize_user_profile(updated)})


@profile_bp.post("/profile/projects")
@login_required
def add_project():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Project title is required."}), 400

    role = (data.get("role") or "Personal Project").strip()
    period = (data.get("period") or "2026").strip()
    summary = (data.get("summary") or "").strip()
    tools = data.get("tools") if isinstance(data.get("tools"), list) else []

    user_id = g.current_user["id"]
    db = get_db()
    db.execute(
        "INSERT INTO projects (user_id, title, role, period, summary, tools) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, title, role, period, summary, json.dumps(tools)),
    )
    log_activity(user_id, f"Added project: {title}", "My Profile")
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify({"profile": serialize_user_profile(updated)}), 201


@profile_bp.delete("/profile/projects/<int:project_id>")
@login_required
def delete_project(project_id):
    user_id = g.current_user["id"]
    db = get_db()
    db.execute(
        "DELETE FROM projects WHERE id = ? AND user_id = ?",
        (project_id, user_id),
    )
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify({"profile": serialize_user_profile(updated)})


@profile_bp.put("/settings")
@login_required
def update_settings():
    data = request.get_json(silent=True) or {}
    user_id = g.current_user["id"]
    db = get_db()

    target_role = (data.get("preferredRole") or g.current_user["target_role"]).strip()
    weekly_goal_hours = int(data.get("weeklyGoalHours", g.current_user["weekly_goal_hours"]))
    experience_level = (data.get("experienceLevel") or g.current_user["experience_level"]).strip()
    weekly_digest = 1 if data.get("weeklyDigest", True) else 0
    roadmap_reminders = 1 if data.get("roadmapReminders", True) else 0
    assessment_alerts = 1 if data.get("assessmentAlerts", False) else 0

    db.execute(
        """
        UPDATE users
        SET target_role = ?, weekly_goal_hours = ?, experience_level = ?,
            weekly_digest = ?, roadmap_reminders = ?, assessment_alerts = ?
        WHERE id = ?
        """,
        (
            target_role,
            weekly_goal_hours,
            experience_level,
            weekly_digest,
            roadmap_reminders,
            assessment_alerts,
            user_id,
        ),
    )
    log_activity(user_id, "Updated learning and notification preferences", "Settings")
    db.commit()

    updated = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify(
        {
            "message": "Preferences saved to SQLite database.",
            "profile": serialize_user_profile(updated),
        }
    )
