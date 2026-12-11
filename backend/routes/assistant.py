"""
Career Assistant API route powered by Google Gemini AI (via google-genai SDK)
with transparent profile-advisor fallback when GEMINI_API_KEY is not configured.
"""

import json
from flask import Blueprint, g, jsonify, request
from auth_utils import login_required
from db import get_db
from gemini_service import generate_career_chat_reply, get_ai_status
from services import compute_career_matches, compute_skill_gap, serialize_user_profile

assistant_bp = Blueprint("assistant", __name__, url_prefix="/api/assistant")


def build_data_driven_reply(user, question):
    """Generate personalized career guidance directly from SQLite profile & gap data."""
    user_id = user["id"]
    q_lower = question.lower()
    db = get_db()

    matches = compute_career_matches(user_id)
    top_role = matches[0]
    second_role = matches[1] if len(matches) > 1 else None
    gap_info = compute_skill_gap(user_id, user["target_role"])

    latest_resume = db.execute(
        "SELECT filename, match_score, missing_skills FROM resume_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1",
        (user_id,),
    ).fetchone()

    pending_roadmap = db.execute(
        "SELECT week, title, priority_skill FROM roadmap_items WHERE user_id = ? AND completed = 0 ORDER BY id ASC LIMIT 2",
        (user_id,),
    ).fetchall()

    gap_names = [item["name"] for item in gap_info["gapSkills"]]
    strong_names = [item["name"] for item in gap_info["metSkills"]]

    if "career" in q_lower or "suitable" in q_lower or "role" in q_lower or "fit" in q_lower:
        second_text = (
            f" Your second strongest option is {second_role['title']} ({second_role['matchPercentage']}% match)."
            if second_role
            else ""
        )
        return (
            f"Based on your saved profile and skill scores, your strongest career match is "
            f"{top_role['title']} at {top_role['matchPercentage']}% readiness.{second_text} "
            f"Your current strengths for {gap_info['role']['title']} include "
            f"{', '.join(strong_names) if strong_names else 'your starter fundamentals'}."
        )

    if "next" in q_lower or "learn" in q_lower or "skill" in q_lower or "gap" in q_lower:
        if gap_names:
            next_tasks = "; ".join(f"{r['week']}: {r['title']}" for r in pending_roadmap)
            task_note = f" Recommended roadmap steps: {next_tasks}." if next_tasks else ""
            return (
                f"For your target role ({gap_info['role']['title']}), your highest-priority skill gaps are "
                f"{', '.join(gap_names[:3])}.{task_note}"
            )
        return (
            f"You already meet the core skill targets for {gap_info['role']['title']}! "
            "Focus on building a portfolio project and practicing interview case studies."
        )

    if "resume" in q_lower or "cv" in q_lower:
        if latest_resume:
            missing = json.loads(latest_resume["missing_skills"] or "[]")
            missing_text = (
                f" Consider adding or building projects around: {', '.join(missing)}."
                if missing
                else " Your resume already covers the core target keywords!"
            )
            return (
                f"Your latest analyzed resume ({latest_resume['filename']}) scored "
                f"{latest_resume['match_score']}% against {gap_info['role']['title']}.{missing_text}"
            )
        return (
            "You haven't analyzed a PDF resume yet. Visit the Resume Analyzer page to upload your PDF "
            f"and see which {gap_info['role']['title']} keywords are detected or missing."
        )

    if "prepare" in q_lower or "roadmap" in q_lower or "interview" in q_lower:
        next_tasks = ", ".join(r["title"] for r in pending_roadmap) or "complete a portfolio capstone"
        return (
            f"To prepare for {gap_info['role']['title']} ({gap_info['matchPercentage']}% ready): "
            f"1) Take the interactive Skill Assessments to benchmark your levels, "
            f"2) Focus on your next roadmap items ({next_tasks}), and "
            f"3) Add measurable project outcomes to your Profile."
        )

    return (
        f"Hi {user['full_name']}! For your target role of {gap_info['role']['title']}, your current "
        f"readiness is {gap_info['matchPercentage']}%. Priority skills to strengthen next: "
        f"{', '.join(gap_names[:3]) if gap_names else 'Portfolio & interview practice'}."
    )


@assistant_bp.get("/status")
@login_required
def assistant_status():
    return jsonify(get_ai_status())


@assistant_bp.post("/chat")
@login_required
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"error": "Message cannot be empty."}), 400
    if len(message) > 1500:
        return jsonify({"error": "Message is too long (maximum 1500 characters)."}), 400

    recent_history = data.get("history") if isinstance(data.get("history"), list) else []
    user = g.current_user
    profile = serialize_user_profile(user)
    gap_info = compute_skill_gap(user["id"], user["target_role"])

    skills_summary = ", ".join(f"{s['name']} ({s['score']}%)" for s in profile["currentSkills"]) or "None"
    projects_summary = ", ".join(p["title"] for p in profile["projects"]) or "None"
    gap_summary = ", ".join(f"{s['name']} (gap {s['gap']}%)" for s in gap_info["gapSkills"]) or "None"

    context_summary = (
        f"Name: {profile['fullName']}\n"
        f"Education: {profile['educationLevel']} in {profile['major']} at {profile['collegeName']}\n"
        f"Career Interests: {', '.join(profile['careerInterests']) or 'General Tech'}\n"
        f"Target Role: {gap_info['role']['title']} ({gap_info['matchPercentage']}% ready)\n"
        f"Current Skills: {skills_summary}\n"
        f"Priority Skill Gaps: {gap_summary}\n"
        f"Projects: {projects_summary}"
    )

    ai_status = get_ai_status()
    ai_reply, ai_error = generate_career_chat_reply(context_summary, message, recent_history)

    if ai_reply:
        return jsonify(
            {
                "reply": ai_reply,
                "mode": "gemini-ai",
                "model": ai_status["model"],
                "aiConfigured": True,
                "notice": None,
            }
        )

    rule_reply = build_data_driven_reply(user, message)
    return jsonify(
        {
            "reply": rule_reply,
            "mode": "profile-advisor",
            "model": ai_status["model"],
            "aiConfigured": ai_status["configured"],
            "notice": ai_error,
        }
    )
