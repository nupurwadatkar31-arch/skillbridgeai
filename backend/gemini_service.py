"""
Google Gemini AI service wrapper for SkillBridge AI.
Uses the official google-genai SDK and keeps the API key strictly on the backend.
"""

import json
import os
from google import genai
from google.genai import errors, types

DEFAULT_GEMINI_MODEL = "gemini-3.8-flash"


def get_gemini_config():
    """Read Gemini API key and model name from environment variables."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    model = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    return api_key, model


def get_ai_status():
    """Return safe public AI configuration status (never exposes the key)."""
    api_key, model = get_gemini_config()
    return {
        "configured": bool(api_key),
        "model": model,
    }


def _classify_api_error(exc):
    """Map Gemini SDK exceptions to clear, user-safe diagnostic messages."""
    message = str(exc)
    lowered = message.lower()

    if "429" in lowered or "resource_exhausted" in lowered or "quota" in lowered or "rate" in lowered:
        return "Gemini API rate limit or quota reached. Please wait a moment and try again."
    if "api_key_invalid" in lowered or "401" in lowered or "403" in lowered or "permission" in lowered:
        return "Gemini API key was rejected. Verify GEMINI_API_KEY in backend/.env."
    return "Gemini AI service is temporarily unavailable. Using profile-based fallback guidance."


def _call_gemini(system_instruction, prompt, response_mime_type=None, max_output_tokens=700):
    """Execute a backend-only call to Google Gemini using google-genai."""
    api_key, model = get_gemini_config()
    if not api_key:
        return None, "GEMINI_API_KEY is not configured in backend/.env."

    try:
        client = genai.Client(api_key=api_key)
        config_kwargs = {
            "system_instruction": system_instruction,
            "temperature": 0.4,
            "max_output_tokens": max_output_tokens,
        }
        if response_mime_type:
            config_kwargs["response_mime_type"] = response_mime_type

        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(**config_kwargs),
        )
        text = (getattr(response, "text", None) or "").strip()

        finish_reason = None
        try:
            if response.candidates:
                finish_reason = str(response.candidates[0].finish_reason)
        except (AttributeError, IndexError, TypeError):
            pass

        if not text:
            return None, f"Gemini returned an empty response. Finish reason: {finish_reason}"

        if finish_reason and "MAX_TOKENS" in finish_reason.upper():
            return text, "Gemini reached its response token limit."

        return text, None
    except errors.APIError as exc:
        return None, _classify_api_error(exc)
    except Exception as exc:
        return None, _classify_api_error(exc)



def generate_career_chat_reply(student_context, question, recent_history=None):
    """
    Generate personalized career guidance from Gemini AI using the student's
    saved profile, skill gaps, and recent chat context.
    Returns (reply_text, error_notice).
    """
    system_instruction = (
        "You are SkillBridge AI, an encouraging, practical career mentor for college students "
        "and fresh graduates. Answer clearly in 3-6 concise sentences or short bullet points. "
        "Base advice on the student's actual skills, target role, skill gaps, and projects. "
        "Cover career guidance, programming/tech explanations, interview prep, and next steps."
    )

    history_lines = []

    if isinstance(recent_history, list):
        for turn in recent_history[-6:]:
            if not isinstance(turn, dict):
                continue

            sender = turn.get("sender", "")
            message_text = turn.get("text", "")

            if not isinstance(message_text, str):
                continue

            message_text = message_text.strip()

            if not message_text:
                continue

            role = "Student" if sender == "user" else "Assistant"
            history_lines.append(f"{role}: {message_text[:400]}")

    history_block = "\n".join(history_lines) if history_lines else "None"

    prompt = (
        f"Student Profile Context:\n{student_context}\n\n"
        f"Recent Conversation:\n{history_block}\n\n"
        f"Current Student Question: {question}"
    )

    return _call_gemini(system_instruction, prompt, max_output_tokens=650)



def analyze_resume_with_ai(resume_text, target_role, detected_skills, missing_skills):
    """
    Use Gemini AI to return structured resume insights (education, experience,
    projects, strengths, weaknesses, suggestions, career suitability, and feedback).
    Returns (parsed_dict, error_notice).
    """
    system_instruction = (
        "You are an expert technical recruiter and career advisor reviewing a student's resume. "
        "Return ONLY valid JSON with these exact keys: "
        '"education" (string), "experience" (array of strings), "projects" (array of strings), '
        '"strengths" (array of 3 concise strings), "weaknesses" (array of 3 concise strings), '
        '"suggestions" (array of 3-4 actionable improvement strings), '
        '"careerSuitability" (string), and "aiFeedback" (string).'
    )

    truncated_text = resume_text[:6500]
    prompt = (
        f"Target Career Role: {target_role}\n"
        f"Keyword-Detected Skills: {', '.join(detected_skills) or 'None'}\n"
        f"Missing Target Role Skills: {', '.join(missing_skills) or 'None'}\n\n"
        f"Extracted Resume Text:\n{truncated_text}"
    )

    raw_json, err = _call_gemini(
        system_instruction,
        prompt,
        response_mime_type="application/json",
        max_output_tokens=900,
    )
    if err or not raw_json:
        return None, err

    try:
        parsed = json.loads(raw_json)
        if not isinstance(parsed, dict):
            return None, "Gemini returned unexpected JSON structure."
        return parsed, None
    except json.JSONDecodeError:
        return None, "Could not parse structured AI resume feedback."
