# SkillBridge AI — Project Report

**Title:** SkillBridge AI – Intelligent Skill Gap Analysis & Career Guidance System  
**Tagline:** *Bridge Your Skills. Build Your Future.*

---

## 1. Abstract

SkillBridge AI is a full-stack web application designed to help college students and fresh graduates bridge the gap between academic learning and industry expectations. By combining structured SQLite skill tracking, PDF resume parsing, interactive skill assessments, visual skill-gap charts, personalized learning roadmaps, and Google Gemini AI guidance, the system transforms fragmented career preparation into a measurable, step-by-step workflow.

## 2. Introduction

College students often struggle to determine which technical and soft skills are required for specific roles such as Data Analyst, Python Developer, Machine Learning Engineer, or Business Analyst. SkillBridge AI addresses this challenge by evaluating a student's current competency profile against industry role benchmarks and guiding them toward targeted improvements.

## 3. Problem Statement

- Students learn isolated topics from disconnected tutorials without understanding how those skills map to job roles.
- Resumes frequently omit role-critical keywords or measurable project outcomes.
- Existing job portals list openings without diagnosing individual skill gaps or generating weekly preparation plans.

## 4. Objectives

- Build an intuitive, responsive SaaS-style career platform using React and CSS.
- Implement secure student registration, login, and user-isolated data storage using Python Flask and SQLite.
- Extract and evaluate skills from uploaded PDF resumes safely on the backend.
- Provide graded skill assessments with instant feedback explanations.
- Visualize strong, weak, and missing skills with Chart.js.
- Integrate Google Gemini AI (`google-genai`) on the backend for personalized career mentoring and resume feedback.

## 5. Existing System vs. Proposed System

| Aspect | Existing Manual Approach | Proposed SkillBridge AI System |
| :--- | :--- | :--- |
| Skill Assessment | Self-guessing or scattered online quizzes | Integrated quizzes that automatically update stored skill scores |
| Resume Review | Static templates with no automated feedback | PDF text extraction, skill matching, and AI strengths/weaknesses review |
| Career Matching | Generic job descriptions | Ranked recommendations factoring skills, education, interests, and projects |
| Learning Plan | Unstructured playlists | Role-tailored 4-week roadmap with topics, exercises, and mini-projects |

## 6. System Architecture

```mermaid
flowchart LR
    User["Student Browser (React + Vite :5173)"] -->|"/api/* (JSON + Bearer Token)"| Proxy["Vite Dev Proxy"]
    Proxy --> Flask["Python Flask REST API (:5000)"]
    Flask --> Auth["auth_utils.py (PBKDF2/scrypt + itsdangerous)"]
    Flask --> PDF["pypdf PDF Text Extractor"]
    Flask --> Services["services.py (Gap & Career Engine)"]
    Flask --> DB[("SQLite (skillgap.db)")]
    Flask --> Gemini["gemini_service.py (google-genai SDK)"]
    Gemini -->|"HTTPS (GEMINI_API_KEY in backend/.env)"| GoogleAI["Google Gemini API (gemini-3.8-flash)"]
```

## 7. Module Descriptions

1. **Authentication & Session Module (`routes/auth.py`, `auth_utils.py`):** Handles validation, password hashing, signed 7-day Bearer tokens, and automatic starter profile seeding.
2. **Profile & Portfolio Module (`routes/profile.py`):** Manages education details, career interests, skill ratings, project CRUD, and student settings.
3. **AI Resume Analyzer (`routes/resume.py`, `gemini_service.py`):** Validates `.pdf` files (<= 5 MB, `%PDF` header), extracts text via `pypdf`, scans skill keywords, computes role match, and generates structured AI or heuristic feedback.
4. **Skill Assessment Module (`routes/assessments.py`):** Serves category-filtered quizzes, grades submissions server-side, returns per-question explanations, and updates `user_skills`.
5. **Skill Gap & Career Engine (`services.py`, `routes/dashboard.py`):** Calculates strong, weak, and missing skills, improvement priorities, recommended topics, and ranked career matches.
6. **Learning Roadmap & Progress Tracker (`routes/dashboard.py`):** Generates 4-week plans per career role, persists milestone toggles, and serves weekly hours and achievements.
7. **AI Career Assistant (`routes/assistant.py`, `gemini_service.py`):** Supplies multi-turn career coaching grounded in the student's live SQLite profile.

## 8. Technologies Used

- **Frontend:** React 19, Vite 8, React Router DOM 7, Lucide React, Chart.js 4, React Chart.js 2, CSS3.
- **Backend:** Python 3.9, Flask 3.1, Flask-CORS, Werkzeug, `itsdangerous`, `pypdf`, `python-dotenv`.
- **Database:** SQLite3 with foreign-key enforcement (`PRAGMA foreign_keys = ON`).
- **AI:** `google-genai` Python SDK targeting `gemini-3.8-flash`.

## 9. Database Design

```mermaid
erDiagram
    users ||--o{ user_skills : has
    users ||--o{ projects : owns
    users ||--o{ resume_analyses : uploads
    users ||--o{ assessment_attempts : completes
    users ||--o{ roadmap_items : tracks
    users ||--o{ activity_logs : records

    users {
        int id PK
        text full_name
        text email UK
        text password_hash
        text education_level
        text college_name
        text target_role
    }
    user_skills {
        int id PK
        int user_id FK
        text skill_name
        text level
        int score
        text source
    }
    projects {
        int id PK
        int user_id FK
        text title
        text period
        text tools
    }
    resume_analyses {
        int id PK
        int user_id FK
        text filename
        int match_score
        text analysis_details
    }
    assessment_attempts {
        int id PK
        int user_id FK
        text assessment_id
        int score
    }
    roadmap_items {
        int id PK
        int user_id FK
        text week
        text title
        int completed
    }
```

## 10. Implementation & Security Highlights

- All SQL queries use parameterized `?` placeholders to prevent SQL injection.
- Passwords are stored exclusively as Werkzeug hashes.
- API keys (`GEMINI_API_KEY`) and token secrets (`FLASK_SECRET_KEY`) remain strictly on the backend and are excluded from version control via `.gitignore`.
- Every protected route enforces `@login_required` and scopes queries by `g.current_user["id"]`.

## 11. Testing & Results

Automated backend tests (`backend/test_api.py`), static linting (`oxlint`), and production bundling (`vite build`) were executed to verify end-to-end correctness. Detailed test cases and actual outcomes are recorded in [TESTING_REPORT.md](TESTING_REPORT.md).

## 12. Limitations

- Live Gemini AI responses require a valid `GEMINI_API_KEY` in `backend/.env`; without one, the system falls back to deterministic profile and heuristic analysis.
- Scanned image-only PDFs without selectable text cannot be parsed without OCR.
- SQLite is ideal for single-node college/demo deployments but not high-concurrency multi-server production traffic.

## 13. Future Scope

Planned enhancements such as OCR resume scanning, live job-board integration, and cloud deployment are detailed in [FUTURE_SCOPE.md](FUTURE_SCOPE.md).

## 14. Conclusion

SkillBridge AI delivers a complete, secure, and beginner-friendly career development platform that unites React, Flask, SQLite, and Google Gemini AI into a cohesive student experience.
