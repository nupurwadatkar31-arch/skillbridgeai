"""
Interactive Skill Assessment API routes: list assessments, fetch questions, grade answers.
"""

from flask import Blueprint, g, jsonify, request
from auth_utils import login_required
from career_catalog import ASSESSMENT_BANK
from db import get_db
from services import log_activity, utc_now_iso

assessments_bp = Blueprint("assessments", __name__, url_prefix="/api/assessments")


def find_assessment(assessment_id):
    for item in ASSESSMENT_BANK:
        if item["id"] == assessment_id:
            return item
    return None


@assessments_bp.get("")
@login_required
def list_assessments():
    db = get_db()
    attempt_rows = db.execute(
        """
        SELECT assessment_id, score, correct_answers, total_questions, created_at
        FROM assessment_attempts
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (g.current_user["id"],),
    ).fetchall()

    latest_by_id = {}
    for row in attempt_rows:
        if row["assessment_id"] not in latest_by_id:
            latest_by_id[row["assessment_id"]] = {
                "score": row["score"],
                "correctAnswers": row["correct_answers"],
                "totalQuestions": row["total_questions"],
                "createdAt": row["created_at"],
            }

    items = []
    for item in ASSESSMENT_BANK:
        items.append(
            {
                "id": item["id"],
                "title": item["title"],
                "skillName": item["skillName"],
                "category": item["category"],
                "duration": item["duration"],
                "difficulty": item["difficulty"],
                "description": item["description"],
                "questionCount": len(item["questions"]),
                "latestAttempt": latest_by_id.get(item["id"]),
            }
        )

    return jsonify({"assessments": items})


@assessments_bp.get("/<assessment_id>")
@login_required
def get_assessment_questions(assessment_id):
    assessment = find_assessment(assessment_id)
    if not assessment:
        return jsonify({"error": "Assessment not found."}), 404

    safe_questions = [
        {"id": q["id"], "prompt": q["prompt"], "options": q["options"]}
        for q in assessment["questions"]
    ]

    return jsonify(
        {
            "assessment": {
                "id": assessment["id"],
                "title": assessment["title"],
                "skillName": assessment["skillName"],
                "category": assessment["category"],
                "duration": assessment["duration"],
                "difficulty": assessment["difficulty"],
                "description": assessment["description"],
                "questions": safe_questions,
            }
        }
    )


@assessments_bp.post("/<assessment_id>/submit")
@login_required
def submit_assessment(assessment_id):
    assessment = find_assessment(assessment_id)
    if not assessment:
        return jsonify({"error": "Assessment not found."}), 404

    data = request.get_json(silent=True) or {}
    answers = data.get("answers") or {}

    questions = assessment["questions"]
    correct = 0
    review = []
    for q in questions:
        selected_idx = answers.get(q["id"])
        is_correct = selected_idx == q["answerIndex"]
        if is_correct:
            correct += 1
        selected_text = (
            q["options"][selected_idx]
            if isinstance(selected_idx, int) and 0 <= selected_idx < len(q["options"])
            else "No answer selected"
        )
        review.append(
            {
                "questionId": q["id"],
                "prompt": q["prompt"],
                "selectedOption": selected_text,
                "correctOption": q["options"][q["answerIndex"]],
                "isCorrect": is_correct,
                "explanation": q.get("explanation", ""),
            }
        )

    total = len(questions)
    score_pct = round((correct / total) * 100) if total else 0
    level = "Strong" if score_pct >= 80 else "Intermediate" if score_pct >= 60 else "Beginner"

    user_id = g.current_user["id"]
    db = get_db()

    db.execute(
        """
        INSERT INTO assessment_attempts (
            user_id, assessment_id, title, skill_name, score,
            total_questions, correct_answers, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            assessment["id"],
            assessment["title"],
            assessment["skillName"],
            score_pct,
            total,
            correct,
            utc_now_iso(),
        ),
    )

    # Update the student's skill proficiency in SQLite
    db.execute(
        """
        INSERT INTO user_skills (user_id, skill_name, level, score, source)
        VALUES (?, ?, ?, ?, 'assessment')
        ON CONFLICT(user_id, skill_name) DO UPDATE SET
            level = excluded.level,
            score = excluded.score,
            source = 'assessment'
        """,
        (user_id, assessment["skillName"], level, score_pct),
    )

    log_activity(
        user_id,
        f"Scored {score_pct}% on {assessment['title']}",
        "Skill Assessment",
    )
    db.commit()

    return jsonify(
        {
            "result": {
                "assessmentId": assessment["id"],
                "title": assessment["title"],
                "skillName": assessment["skillName"],
                "score": score_pct,
                "correctAnswers": correct,
                "totalQuestions": total,
                "level": level,
                "review": review,
            }
        }
    )
