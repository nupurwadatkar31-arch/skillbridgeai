"""
AI Resume Analyzer API routes: PDF text extraction (pypdf), structured section
detection, skill matching, and Google Gemini AI resume feedback.
"""

import io
import json
import re
from flask import Blueprint, g, jsonify, request
from pypdf import PdfReader
from werkzeug.utils import secure_filename
from auth_utils import login_required
from career_catalog import CAREER_ROLES, SKILL_KEYWORDS
from db import get_db
from gemini_service import analyze_resume_with_ai, get_ai_status
from services import log_activity, utc_now_iso

resume_bp = Blueprint("resume", __name__, url_prefix="/api/resume")


def extract_skills_from_text(text):
    """Scan extracted resume text for matching skill keywords."""
    lowered = text.lower()
    found = []

    for skill_name, keywords in SKILL_KEYWORDS.items():
        for kw in keywords:
            pattern = r"\b" + re.escape(kw) + r"\b"
            if re.search(pattern, lowered):
                found.append(skill_name)
                break

    return found


def find_role(role_title):
    for role in CAREER_ROLES:
        if role["title"].lower() == (role_title or "").strip().lower():
            return role
    return CAREER_ROLES[0]


def extract_sections_fallback(full_text, target_role, extracted_skills, missing_skills, match_score):
    """
    Deterministic heuristic parser used when GEMINI_API_KEY is not configured or unavailable.
    Never invents claims; derives findings strictly from extracted PDF text and skill match.
    """
    lines = [line.strip() for line in full_text.splitlines() if line.strip()]

    edu_lines = [
        line
        for line in lines
        if any(
            kw in line.lower()
            for kw in ["b.tech", "b.e", "b.sc", "bca", "mca", "m.tech", "university", "college", "bachelor", "master"]
        )
    ]
    exp_lines = [
        line
        for line in lines
        if any(kw in line.lower() for kw in ["intern", "experience", "developer", "analyst", "engineer", "coordinator"])
    ]
    proj_lines = [
        line
        for line in lines
        if any(kw in line.lower() for kw in ["project", "dashboard", "system", "app", "prediction", "analysis"])
    ]

    strengths = []
    if extracted_skills:
        strengths.append(f"Demonstrates {len(extracted_skills)} recognized technical/soft skill(s): {', '.join(extracted_skills[:5])}.")
    if proj_lines:
        strengths.append("Includes hands-on project descriptions that support practical capability.")
    if edu_lines:
        strengths.append("Clearly lists academic background and qualifications.")
    if not strengths:
        strengths.append("PDF text is cleanly selectable and machine-readable for ATS scanners.")

    weaknesses = []
    if missing_skills:
        weaknesses.append(f"Missing target keywords for {target_role}: {', '.join(missing_skills)}.")
    if len(lines) < 12:
        weaknesses.append("Resume text appears brief; consider expanding project impact bullets.")
    if not exp_lines:
        weaknesses.append("Limited internship or practical experience keywords detected.")
    if not weaknesses:
        weaknesses.append("Could further quantify project outcomes with percentages or dataset sizes.")

    suggestions = [
        f"Add measurable outcomes (metrics, dataset size, or speedups) to project bullets.",
        (
            f"Build or highlight experience in {', '.join(missing_skills[:3])} to improve {target_role} fit."
            if missing_skills
            else f"Tailor your summary headline specifically toward {target_role} roles."
        ),
        "Include GitHub or portfolio links for each featured project.",
    ]

    suitability = (
        f"Strong alignment ({match_score}%) for {target_role} roles."
        if match_score >= 70
        else f"Developing alignment ({match_score}%) for {target_role}; closing missing skill gaps will boost readiness."
    )

    return {
        "education": edu_lines[0] if edu_lines else "Education section not explicitly matched in extracted text.",
        "experience": exp_lines[:4] or ["No explicit internship/work title lines matched in text."],
        "projects": proj_lines[:4] or ["No explicit project title lines matched in text."],
        "strengths": strengths[:3],
        "weaknesses": weaknesses[:3],
        "suggestions": suggestions,
        "careerSuitability": suitability,
        "aiFeedback": (
            "Structured heuristic analysis completed from extracted PDF text. "
            "Add GEMINI_API_KEY in backend/.env to enable deeper Gemini AI resume coaching."
        ),
    }


@resume_bp.post("/analyze")
@login_required
def analyze_resume():
    if "resume" not in request.files:
        return jsonify({"error": "No PDF file provided under 'resume' field."}), 400

    uploaded = request.files["resume"]
    filename = secure_filename(uploaded.filename or "")
    if not filename or not filename.lower().endswith(".pdf"):
        return jsonify({"error": "Please upload a valid .pdf file."}), 400

    raw_bytes = uploaded.read()
    if not raw_bytes:
        return jsonify({"error": "The uploaded PDF file appears to be empty."}), 400

    # Verify PDF header signature
    if not raw_bytes.lstrip().startswith(b"%PDF"):
        return jsonify({"error": "File does not appear to be a valid PDF document."}), 400

    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
        extracted_pages = [page.extract_text() or "" for page in reader.pages]
        full_text = "\n".join(extracted_pages).strip()
    except Exception:
        return jsonify({"error": "Could not read this PDF. Make sure it is a valid, unencrypted PDF."}), 400

    if not full_text:
        return (
            jsonify(
                {
                    "error": (
                        "No selectable text was found in this PDF. Please export a text-based PDF "
                        "(rather than a scanned image) and try again."
                    )
                }
            ),
            422,
        )

    user_id = g.current_user["id"]
    target_role_name = (request.form.get("targetRole") or g.current_user["target_role"]).strip()
    role = find_role(target_role_name)

    extracted_skills = extract_skills_from_text(full_text)
    required_names = [s["name"] for s in role["requiredSkills"]]
    matched_required = [s for s in required_names if s in extracted_skills]
    missing_skills = [s for s in required_names if s not in extracted_skills]
    match_score = round((len(matched_required) / len(required_names)) * 100) if required_names else 0

    word_count = len(full_text.split())
    page_count = len(reader.pages)

    summary = (
        f"Scanned {page_count} page(s) ({word_count} words). Detected {len(extracted_skills)} "
        f"recognized skill(s), matching {len(matched_required)} of {len(required_names)} core "
        f"requirements for {role['title']}."
    )

    # Try Gemini AI structured resume review, fall back cleanly if no key / error
    ai_status = get_ai_status()
    ai_details, ai_notice = analyze_resume_with_ai(
        full_text, role["title"], extracted_skills, missing_skills
    )
    if ai_details:
        ai_mode = "gemini-ai"
    else:
        ai_mode = "heuristic-parser"
        ai_details = extract_sections_fallback(
            full_text, role["title"], extracted_skills, missing_skills, match_score
        )

    details_payload = {
        **ai_details,
        "aiMode": ai_mode,
        "aiConfigured": ai_status["configured"],
        "aiNotice": ai_notice,
    }

    db = get_db()
    for skill_name in extracted_skills:
        db.execute(
            """
            INSERT INTO user_skills (user_id, skill_name, level, score, source)
            VALUES (?, ?, 'Intermediate', 72, 'resume')
            ON CONFLICT(user_id, skill_name) DO NOTHING
            """,
            (user_id, skill_name),
        )

    db.execute(
        """
        INSERT INTO resume_analyses (
            user_id, filename, page_count, word_count,
            extracted_skills, missing_skills, target_role, match_score,
            summary, analysis_details, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            filename,
            page_count,
            word_count,
            json.dumps(extracted_skills),
            json.dumps(missing_skills),
            role["title"],
            match_score,
            summary,
            json.dumps(details_payload),
            utc_now_iso(),
        ),
    )

    log_activity(user_id, f"Analyzed resume '{filename}' for {role['title']}", "Resume Analyzer")
    db.commit()

    return jsonify(
        {
            "analysis": {
                "filename": filename,
                "pageCount": page_count,
                "wordCount": word_count,
                "targetRole": role["title"],
                "matchScore": match_score,
                "extractedSkills": extracted_skills,
                "missingSkills": missing_skills,
                "summary": summary,
                "details": details_payload,
            }
        }
    )


@resume_bp.get("/history")
@login_required
def resume_history():
    db = get_db()
    rows = db.execute(
        """
        SELECT id, filename, page_count, word_count, extracted_skills, missing_skills,
               target_role, match_score, summary, analysis_details, created_at
        FROM resume_analyses
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 5
        """,
        (g.current_user["id"],),
    ).fetchall()

    return jsonify(
        {
            "history": [
                {
                    "id": r["id"],
                    "filename": r["filename"],
                    "pageCount": r["page_count"],
                    "wordCount": r["word_count"],
                    "extractedSkills": json.loads(r["extracted_skills"]),
                    "missingSkills": json.loads(r["missing_skills"]),
                    "targetRole": r["target_role"],
                    "matchScore": r["match_score"],
                    "summary": r["summary"],
                    "details": json.loads(r["analysis_details"] or "{}"),
                    "createdAt": r["created_at"],
                }
                for r in rows
            ]
        }
    )
