"""
Shared business logic helpers for SkillBridge AI backend.
"""

import json
from datetime import datetime, timezone
from career_catalog import CAREER_ROLES, STARTER_ROADMAP, STARTER_SKILLS
from db import get_db

SKILL_LEARNING_TOPICS = {
    "SQL": ["JOINs (INNER, LEFT, SELF)", "GROUP BY & HAVING aggregations", "Window functions & CTEs"],
    "Python": ["Lists, dicts, and sets", "Functions, modules & error handling", "Pandas DataFrames & data cleaning"],
    "Data Visualization": ["Choosing the right chart type", "KPI dashboard layout & hierarchy", "Power BI / Tableau / Chart.js basics"],
    "Statistics": ["Descriptive stats & distributions", "Probability & sampling", "Hypothesis & A/B testing"],
    "Excel & Spreadsheets": ["Pivot tables & slicers", "XLOOKUP / INDEX-MATCH", "Conditional formatting & charts"],
    "Communication": ["Executive summary writing", "Translating metrics for stakeholders", "STAR interview storytelling"],
    "Problem Solving": ["Root-cause breakdown trees", "Edge-case & outlier checks", "Algorithmic time/space tradeoffs"],
    "Git & GitHub": ["Feature branching & commits", "Pull requests & code reviews", "Resolving merge conflicts"],
    "APIs & Flask": ["REST endpoints & HTTP status codes", "Request validation & auth tokens", "Connecting Flask to SQLite"],
    "Machine Learning": ["Train/test split & cross-validation", "Regression & classification models", "Precision, recall, F1 & ROC-AUC"],
    "Business Strategy": ["North Star & funnel KPIs", "Requirements & user stories", "ROI & cost-benefit framing"],
}

ROADMAP_ENRICHMENT = {
    "SQL": (
        "Relational joins, aggregations, CTEs, and ranking window functions",
        "Write 5 analytical queries answering revenue and retention questions.",
        "Build a SQL Sales & Customer Retention Case Study notebook.",
    ),
    "Statistics": (
        "Mean vs. median, standard deviation, p-values, and confidence intervals",
        "Compute summary metrics and run an A/B conversion test on sample CSV data.",
        "Publish a 1-page statistical experiment summary report.",
    ),
    "Data Visualization": (
        "KPI selection, visual hierarchy, color contrast, and trend storytelling",
        "Design a 3-chart sales and customer cohort dashboard without clutter.",
        "Create an interactive KPI Dashboard (Power BI, Tableau Public, or Chart.js).",
    ),
    "Python": (
        "Data structures, file handling, Pandas cleaning, and clean functions",
        "Write a script that cleans missing values and exports summary metrics.",
        "Build an automated CSV Analyzer CLI or Jupyter notebook.",
    ),
    "APIs & Flask": (
        "Flask blueprints, JSON validation, SQLite queries, and error handling",
        "Create GET/POST/DELETE endpoints with status codes and unit tests.",
        "Build a Student Task or Expense Tracker REST API with Flask & SQLite.",
    ),
    "Git & GitHub": (
        "Branching, clean commit messages, pull requests, and README docs",
        "Create a feature branch, commit changes, and open a pull request.",
        "Document one of your projects with setup steps and screenshots.",
    ),
    "Machine Learning": (
        "Feature engineering, Scikit-Learn pipelines, and model evaluation metrics",
        "Train and compare Logistic Regression vs. Random Forest on a sample dataset.",
        "Deploy a predictive scoring script behind a simple Flask endpoint.",
    ),
    "Excel & Spreadsheets": (
        "Pivot tables, XLOOKUP, data validation, and cohort summaries",
        "Build a monthly sales tracker with dynamic formulas and pivot charts.",
        "Create a Business Operations KPI Workbook.",
    ),
    "Business Strategy": (
        "Funnel metrics, user stories, acceptance criteria, and ROI framing",
        "Map a sample checkout funnel and list 3 conversion improvement ideas.",
        "Write a concise 2-page Product & Business Case Study.",
    ),
    "Communication": (
        "Executive summaries, structured slides, and STAR behavioral answers",
        "Summarize a technical project in 3 bullet points for a non-technical reader.",
        "Record or rehearse a 3-minute project walkthrough pitch.",
    ),
    "Portfolio Readiness": (
        "Clean GitHub repositories, quantified resume bullets, and demo prep",
        "Rewrite 3 project bullets using Action + Tool + Measurable Impact.",
        "Assemble your 2-project portfolio link and re-scan your PDF resume.",
    ),
}


def utc_now_iso():
    """Return current UTC timestamp formatted cleanly for display and storage."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def log_activity(user_id, title, category):
    """Record a student workspace activity entry in SQLite."""
    db = get_db()
    db.execute(
        "INSERT INTO activity_logs (user_id, title, category, created_at) VALUES (?, ?, ?, ?)",
        (user_id, title, category, utc_now_iso()),
    )


def get_initials(full_name):
    """Compute up to 2 uppercase initials from a student's name."""
    parts = [p for p in (full_name or "").strip().split() if p]
    if not parts:
        return "SB"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def get_user_skill_map(user_id):
    """Return a dict mapping skill_name -> score for a student."""
    db = get_db()
    rows = db.execute(
        "SELECT skill_name, score FROM user_skills WHERE user_id = ?",
        (user_id,),
    ).fetchall()
    return {row["skill_name"]: row["score"] for row in rows}


def compute_skill_gap(user_id, role_id_or_title=None):
    """
    Compare a student's current skills against a target career role.
    Distinguishes Met Skills, Weak Skills (present but below target), and
    Missing Skills (not yet recorded), plus improvement priorities and topics.
    """
    selected_role = CAREER_ROLES[0]
    if role_id_or_title:
        needle = role_id_or_title.strip().lower()
        for role in CAREER_ROLES:
            if role["id"].lower() == needle or role["title"].lower() == needle:
                selected_role = role
                break

    skill_map = get_user_skill_map(user_id)
    comparisons = []
    ratios = []

    for req in selected_role["requiredSkills"]:
        has_skill = req["name"] in skill_map
        current = skill_map[req["name"]] if has_skill else 0
        target = req["target"]
        gap = max(0, target - current)
        is_met = current >= target - 5

        if is_met:
            status = "met"
            priority = "Low"
        elif not has_skill or current < 45:
            status = "missing" if not has_skill else "weak"
            priority = "High"
        else:
            status = "weak"
            priority = "High" if gap >= 20 else "Medium"

        ratios.append(min(current / target, 1.0))
        comparisons.append(
            {
                "name": req["name"],
                "current": current,
                "target": target,
                "gap": gap,
                "isMet": is_met,
                "status": status,
                "priority": priority,
                "recommendedTopics": SKILL_LEARNING_TOPICS.get(
                    req["name"], ["Core concepts", "Hands-on practice exercises"]
                ),
            }
        )

    match_pct = round((sum(ratios) / len(ratios)) * 100) if ratios else 0
    met_skills = [item for item in comparisons if item["status"] == "met"]
    weak_skills = [item for item in comparisons if item["status"] == "weak"]
    missing_skills = [item for item in comparisons if item["status"] == "missing"]
    gap_skills = sorted(
        [item for item in comparisons if not item["isMet"]],
        key=lambda item: item["gap"],
        reverse=True,
    )

    recommended_topics = []
    for item in gap_skills[:4]:
        recommended_topics.append(
            {
                "skill": item["name"],
                "priority": item["priority"],
                "topics": item["recommendedTopics"],
            }
        )

    return {
        "role": selected_role,
        "matchPercentage": match_pct,
        "skills": comparisons,
        "metSkills": met_skills,
        "weakSkills": weak_skills,
        "missingSkills": missing_skills,
        "gapSkills": gap_skills,
        "recommendedTopics": recommended_topics,
    }


def compute_career_matches(user_id):
    """
    Compute personalized career matches using skills, education, interests,
    projects, and assessment attempts from SQLite.
    """
    db = get_db()
    user_row = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    interests = json.loads((user_row["career_interests"] if user_row else "[]") or "[]")
    education = (user_row["education_level"] if user_row else "") or ""
    major = (user_row["major"] if user_row else "") or ""

    project_count = db.execute(
        "SELECT COUNT(*) AS cnt FROM projects WHERE user_id = ?", (user_id,)
    ).fetchone()["cnt"]
    attempt_rows = db.execute(
        "SELECT skill_name, score FROM assessment_attempts WHERE user_id = ? ORDER BY id DESC",
        (user_id,),
    ).fetchall()
    assessed_skills = [r["skill_name"] for r in attempt_rows]

    results = []
    interest_text = " ".join(interests).lower()

    for role in CAREER_ROLES:
        gap_info = compute_skill_gap(user_id, role["id"])
        matched_names = [s["name"] for s in gap_info["metSkills"]]
        weak_names = [s["name"] for s in gap_info["weakSkills"]]
        missing_names = [s["name"] for s in gap_info["missingSkills"]]

        # Small contextual fit bonus (capped at +6%) when interests/projects align
        bonus = 0
        role_lower = role["title"].lower()
        if any(word in interest_text for word in role_lower.split()):
            bonus += 3
        if project_count >= 1:
            bonus += 2
        if any(skill["name"] in assessed_skills for skill in role["requiredSkills"]):
            bonus += 1

        adjusted_match = min(100, gap_info["matchPercentage"] + bonus)

        reasons = []
        if matched_names:
            reasons.append(f"strong foundations in {', '.join(matched_names[:3])}")
        if any(word in interest_text for word in role_lower.split()):
            reasons.append("alignment with your listed career interests")
        if education:
            reasons.append(f"your {education} ({major}) background")
        if project_count >= 1:
            reasons.append(f"{project_count} portfolio project(s) on file")

        why_suitable = (
            "Recommended based on " + ", ".join(reasons) + "."
            if reasons
            else "Balanced entry-level growth path matching starter technical skills."
        )

        combined_gaps = missing_names + weak_names
        next_steps = []
        if combined_gaps:
            next_steps.append(
                f"Prioritize closing gaps in {', '.join(combined_gaps[:2])} via your Learning Roadmap."
            )
        next_steps.append(
            f"Complete a Skill Assessment in {combined_gaps[0] if combined_gaps else role['requiredSkills'][0]['name']} to verify readiness."
        )
        next_steps.append(f"Add 1 quantified {role['title']} project to your Profile portfolio.")

        results.append(
            {
                **role,
                "matchPercentage": adjusted_match,
                "matchedSkills": matched_names,
                "missingSkills": combined_gaps,
                "whySuitable": why_suitable,
                "nextSteps": next_steps,
            }
        )

    results.sort(key=lambda item: item["matchPercentage"], reverse=True)
    return results


def serialize_user_profile(user_row):
    """Build a complete JSON-ready student profile from SQLite tables."""
    db = get_db()
    user_id = user_row["id"]

    skills_rows = db.execute(
        "SELECT skill_name, level, score, source FROM user_skills WHERE user_id = ? ORDER BY score DESC",
        (user_id,),
    ).fetchall()

    project_rows = db.execute(
        "SELECT id, title, role, period, summary, tools FROM projects WHERE user_id = ? ORDER BY id DESC",
        (user_id,),
    ).fetchall()

    return {
        "id": user_id,
        "fullName": user_row["full_name"],
        "initials": get_initials(user_row["full_name"]),
        "email": user_row["email"],
        "educationLevel": user_row["education_level"],
        "collegeName": user_row["college_name"],
        "major": user_row["major"],
        "graduationYear": user_row["graduation_year"],
        "location": user_row["location"],
        "targetRole": user_row["target_role"],
        "bio": user_row["bio"],
        "careerInterests": json.loads(user_row["career_interests"] or "[]"),
        "currentSkills": [
            {
                "name": row["skill_name"],
                "level": row["level"],
                "score": row["score"],
                "source": row["source"],
            }
            for row in skills_rows
        ],
        "projects": [
            {
                "id": row["id"],
                "title": row["title"],
                "role": row["role"],
                "period": row["period"],
                "summary": row["summary"],
                "tools": json.loads(row["tools"] or "[]"),
            }
            for row in project_rows
        ],
        "settings": {
            "preferredRole": user_row["target_role"],
            "weeklyGoalHours": user_row["weekly_goal_hours"],
            "experienceLevel": user_row["experience_level"],
            "weeklyDigest": bool(user_row["weekly_digest"]),
            "roadmapReminders": bool(user_row["roadmap_reminders"]),
            "assessmentAlerts": bool(user_row["assessment_alerts"]),
        },
    }


def enrich_roadmap_fields(priority_skill):
    """Return (topics, exercise, mini_project) for a roadmap priority skill."""
    return ROADMAP_ENRICHMENT.get(
        priority_skill,
        (
            f"Core {priority_skill} concepts and practical patterns",
            f"Complete 2 hands-on practice tasks focused on {priority_skill}.",
            f"Build a small portfolio demo applying {priority_skill}.",
        ),
    )


def seed_new_student_data(user_id, full_name):
    """Populate starter skills, sample project, roadmap, and welcome log for new accounts."""
    db = get_db()

    for skill_name, level, score in STARTER_SKILLS:
        db.execute(
            "INSERT INTO user_skills (user_id, skill_name, level, score, source) VALUES (?, ?, ?, ?, 'starter')",
            (user_id, skill_name, level, score),
        )

    db.execute(
        """
        INSERT INTO projects (user_id, title, role, period, summary, tools)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            "Campus Placement Trends Case Study",
            "Academic Project",
            "2026",
            "Starter project template. Edit your profile to replace or add your real projects.",
            json.dumps(["Python", "SQL", "Excel"]),
        ),
    )

    for week, theme, priority_skill, title, resource, duration, completed in STARTER_ROADMAP:
        topics, exercise, mini_project = enrich_roadmap_fields(priority_skill)
        db.execute(
            """
            INSERT INTO roadmap_items
                (user_id, week, theme, priority_skill, title, resource, duration, completed, topics, exercise, mini_project)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                week,
                theme,
                priority_skill,
                title,
                resource,
                duration,
                completed,
                topics,
                exercise,
                mini_project,
            ),
        )

    log_activity(user_id, f"Created SkillBridge AI account for {full_name}", "Account")
    db.commit()
