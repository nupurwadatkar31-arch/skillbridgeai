"""
Dashboard, Skill Gap Analysis, Career Recommendations, Learning Roadmap,
and Progress Tracker API routes backed by SQLite.
"""

from flask import Blueprint, g, jsonify, request
from auth_utils import login_required
from career_catalog import CAREER_ROLES, ROLE_ROADMAPS
from db import get_db
from services import (
    compute_career_matches,
    compute_skill_gap,
    enrich_roadmap_fields,
    log_activity,
    serialize_user_profile,
)

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api")


def group_roadmap_rows(rows):
    """Group flat roadmap_items rows into ordered week blocks."""
    weeks_map = {}
    for row in rows:
        week_key = row["week"]
        if week_key not in weeks_map:
            weeks_map[week_key] = {
                "week": row["week"],
                "theme": row["theme"],
                "prioritySkill": row["priority_skill"],
                "milestones": [],
            }
        default_topics, default_ex, default_proj = enrich_roadmap_fields(row["priority_skill"])
        weeks_map[week_key]["milestones"].append(
            {
                "id": row["id"],
                "title": row["title"],
                "resource": row["resource"],
                "duration": row["duration"],
                "completed": bool(row["completed"]),
                "topics": row["topics"] or default_topics,
                "exercise": row["exercise"] or default_ex,
                "miniProject": row["mini_project"] or default_proj,
            }
        )
    return list(weeks_map.values())


@dashboard_bp.get("/dashboard")
@login_required
def get_dashboard():
    user = g.current_user
    user_id = user["id"]
    db = get_db()

    skill_count = db.execute(
        "SELECT COUNT(*) AS cnt FROM user_skills WHERE user_id = ?", (user_id,)
    ).fetchone()["cnt"]

    roadmap_rows = db.execute(
        "SELECT completed FROM roadmap_items WHERE user_id = ?", (user_id,)
    ).fetchall()
    total_goals = len(roadmap_rows)
    completed_goals = sum(1 for r in roadmap_rows if r["completed"])
    learning_progress = round((completed_goals / total_goals) * 100) if total_goals else 0

    career_matches = compute_career_matches(user_id)
    top_career = career_matches[0] if career_matches else None
    target_gap = compute_skill_gap(user_id, user["target_role"])

    activity_rows = db.execute(
        """
        SELECT id, title, category, created_at
        FROM activity_logs
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 6
        """,
        (user_id,),
    ).fetchall()

    return jsonify(
        {
            "profile": serialize_user_profile(user),
            "overview": {
                "careerReadinessScore": target_gap["matchPercentage"],
                "currentSkillCount": skill_count,
                "completedLearningGoals": completed_goals,
                "totalLearningGoals": total_goals,
                "overallLearningProgress": learning_progress,
                "recommendedRole": top_career["title"] if top_career else user["target_role"],
                "recommendedMatch": top_career["matchPercentage"] if top_career else 0,
                "targetRole": target_gap["role"]["title"],
                "targetRoleMatch": target_gap["matchPercentage"],
                "recentActivity": [
                    {
                        "id": row["id"],
                        "title": row["title"],
                        "category": row["category"],
                        "time": row["created_at"],
                    }
                    for row in activity_rows
                ],
            },
        }
    )


@dashboard_bp.get("/skill-gap")
@login_required
def get_skill_gap():
    role_param = request.args.get("role") or g.current_user["target_role"]
    gap_data = compute_skill_gap(g.current_user["id"], role_param)
    return jsonify(gap_data)


@dashboard_bp.get("/careers")
@login_required
def get_careers():
    matches = compute_career_matches(g.current_user["id"])
    return jsonify({"careers": matches})


@dashboard_bp.get("/roadmap")
@login_required
def get_roadmap():
    db = get_db()
    rows = db.execute(
        """
        SELECT id, week, theme, priority_skill, title, resource, duration, completed,
               topics, exercise, mini_project
        FROM roadmap_items
        WHERE user_id = ?
        ORDER BY id ASC
        """,
        (g.current_user["id"],),
    ).fetchall()
    return jsonify(
        {
            "targetRole": g.current_user["target_role"],
            "weeks": group_roadmap_rows(rows),
        }
    )


@dashboard_bp.post("/roadmap/generate")
@login_required
def generate_role_roadmap():
    data = request.get_json(silent=True) or {}
    requested_role = (data.get("role") or g.current_user["target_role"]).strip()

    matched_role = CAREER_ROLES[0]["title"]
    for role in CAREER_ROLES:
        if role["title"].lower() == requested_role.lower() or role["id"].lower() == requested_role.lower():
            matched_role = role["title"]
            break

    template = ROLE_ROADMAPS.get(matched_role, ROLE_ROADMAPS["Data Analyst"])
    user_id = g.current_user["id"]
    db = get_db()

    db.execute("UPDATE users SET target_role = ? WHERE id = ?", (matched_role, user_id))
    db.execute("DELETE FROM roadmap_items WHERE user_id = ?", (user_id,))

    for week, theme, priority_skill, title, resource, duration, _default_done in template:
        topics, exercise, mini_project = enrich_roadmap_fields(priority_skill)
        db.execute(
            """
            INSERT INTO roadmap_items
                (user_id, week, theme, priority_skill, title, resource, duration, completed, topics, exercise, mini_project)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
            """,
            (user_id, week, theme, priority_skill, title, resource, duration, topics, exercise, mini_project),
        )

    log_activity(user_id, f"Generated gap-aligned 4-week roadmap for {matched_role}", "Learning Roadmap")
    db.commit()

    rows = db.execute(
        """
        SELECT id, week, theme, priority_skill, title, resource, duration, completed,
               topics, exercise, mini_project
        FROM roadmap_items
        WHERE user_id = ?
        ORDER BY id ASC
        """,
        (user_id,),
    ).fetchall()

    return jsonify(
        {
            "message": f"Generated 4-week roadmap for {matched_role}.",
            "targetRole": matched_role,
            "weeks": group_roadmap_rows(rows),
        }
    )


@dashboard_bp.patch("/roadmap/<int:item_id>/toggle")
@login_required
def toggle_roadmap_item(item_id):
    user_id = g.current_user["id"]
    db = get_db()
    item = db.execute(
        "SELECT id, title, completed FROM roadmap_items WHERE id = ? AND user_id = ?",
        (item_id, user_id),
    ).fetchone()

    if not item:
        return jsonify({"error": "Roadmap milestone not found."}), 404

    new_state = 0 if item["completed"] else 1
    db.execute(
        "UPDATE roadmap_items SET completed = ? WHERE id = ? AND user_id = ?",
        (new_state, item_id, user_id),
    )
    status_label = "Completed" if new_state else "Reopened"
    log_activity(user_id, f"{status_label} milestone: {item['title']}", "Learning Roadmap")
    db.commit()

    rows = db.execute(
        """
        SELECT id, week, theme, priority_skill, title, resource, duration, completed,
               topics, exercise, mini_project
        FROM roadmap_items
        WHERE user_id = ?
        ORDER BY id ASC
        """,
        (user_id,),
    ).fetchall()
    return jsonify({"weeks": group_roadmap_rows(rows)})


@dashboard_bp.get("/progress")
@login_required
def get_progress():
    user_id = g.current_user["id"]
    db = get_db()

    skills = db.execute(
        "SELECT skill_name, level, score, source FROM user_skills WHERE user_id = ? ORDER BY score DESC",
        (user_id,),
    ).fetchall()

    completed_skills = [
        {
            "name": s["skill_name"],
            "badge": s["level"],
            "score": s["score"],
            "source": s["source"],
        }
        for s in skills
        if s["score"] >= 70
    ]

    # Pending skills: skills below 70 plus target-role gap skills not yet at target
    gap_info = compute_skill_gap(user_id, g.current_user["target_role"])
    pending_skills = [
        {
            "name": g_item["name"],
            "priority": "High" if g_item["gap"] >= 20 else "Medium",
            "current": g_item["current"],
            "target": g_item["target"],
        }
        for g_item in gap_info["gapSkills"]
    ]

    roadmap_rows = db.execute(
        "SELECT week, duration, completed FROM roadmap_items WHERE user_id = ?",
        (user_id,),
    ).fetchall()

    # Summarize hours by week based on completed milestones
    week_hours_map = {}
    for r in roadmap_rows:
        wk = r["week"]
        hrs_str = (r["duration"] or "0").split()[0]
        try:
            hrs = float(hrs_str)
        except ValueError:
            hrs = 2.0
        week_hours_map.setdefault(wk, 0.0)
        if r["completed"]:
            week_hours_map[wk] += hrs

    weekly_hours = [{"week": wk, "hours": hrs} for wk, hrs in week_hours_map.items()]

    attempts_count = db.execute(
        "SELECT COUNT(*) AS cnt FROM assessment_attempts WHERE user_id = ?", (user_id,)
    ).fetchone()["cnt"]
    resume_count = db.execute(
        "SELECT COUNT(*) AS cnt FROM resume_analyses WHERE user_id = ?", (user_id,)
    ).fetchone()["cnt"]
    completed_milestones = sum(1 for r in roadmap_rows if r["completed"])

    achievements = []
    if completed_milestones >= 1:
        achievements.append(
            {
                "id": "ach-roadmap",
                "title": "Roadmap Starter",
                "detail": f"Completed {completed_milestones} learning roadmap milestone(s).",
                "date": "Active",
            }
        )
    if attempts_count >= 1:
        achievements.append(
            {
                "id": "ach-assess",
                "title": "Skill Verifier",
                "detail": f"Finished {attempts_count} interactive skill assessment(s).",
                "date": "Active",
            }
        )
    if resume_count >= 1:
        achievements.append(
            {
                "id": "ach-resume",
                "title": "Resume Ready",
                "detail": f"Analyzed {resume_count} PDF resume(s) for skill matching.",
                "date": "Active",
            }
        )
    if not achievements:
        achievements.append(
            {
                "id": "ach-start",
                "title": "Profile Created",
                "detail": "Complete a roadmap milestone, quiz, or resume scan to unlock more badges.",
                "date": "Today",
            }
        )

    return jsonify(
        {
            "weeklyHours": weekly_hours,
            "completedSkills": completed_skills,
            "pendingSkills": pending_skills,
            "achievements": achievements,
            "totalCompletedHours": round(sum(w["hours"] for w in weekly_hours), 1),
        }
    )
