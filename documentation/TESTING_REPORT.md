# SkillBridge AI — Testing Report

**Date:** 2026-12-11  
**Environment:** Windows, Python 3.9.2 (`backend/.venv`), Node v24.19.0, Vite 8.4.1, Flask 3.1.3, SQLite3

---

## 1. Automated Backend API Tests (`backend/test_api.py`)

Command executed:
```powershell
.\.venv\Scripts\python.exe -m unittest test_api.py -v
```

| Test Case | Scope Covered | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| `test_health_and_auth_guards` | `GET /api/health` and unauthorized `GET /api/dashboard` | `200 OK` on health; `401` on protected endpoint without token | `200 OK` (`SkillBridge AI Flask Backend`), `401` returned | **PASS** |
| `test_registration_and_login_validation` | `POST /api/auth/register`, duplicate email check, bad/good `POST /api/auth/login` | `201` on register, `409` on duplicate email, `401` on wrong password, `200` on valid login | All status codes matched | **PASS** |
| `test_full_student_workflow` | `/api/auth/me`, `/api/dashboard`, `/api/profile`, `/api/profile/skills`, `/api/settings`, `/api/assessments` + submit + review explanations, `/api/roadmap/generate` + `/toggle`, `/api/profile/projects` add/delete, `/api/skill-gap`, `/api/careers`, `/api/progress`, `/api/assistant/status`, `/api/assistant/chat` (empty + fallback mode), `/api/resume/analyze` (non-PDF rejected + valid PDF parsed) & `/history` | All endpoints validate input, persist to isolated temporary SQLite DB, and return expected JSON payloads | Ran in 2.185s; all assertions passed | **PASS** |

**Summary:** `Ran 3 tests in 2.185s — OK`.

---

## 2. Frontend Static Linting (`oxlint`)

Command executed:
```powershell
npm run lint
```

| Check | Files Scanned | Rules | Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| `oxlint` | 32 files | 104 rules | `Found 0 warnings and 0 errors` (235ms) | **PASS** |

---

## 3. Frontend Production Bundle (`vite build`)

Command executed:
```powershell
npm run build
```

| Check | Output | Build Time | Status |
| :--- | :--- | :--- | :--- |
| `vite build` | `dist/index.html` (0.99 kB), `dist/assets/*.css` (29.52 kB), `dist/assets/*.js` (563.01 kB) | 5.24s | **PASS** |

---

## 4. Feature Readiness Classification

- **Fully Working (No External Keys Needed):** Registration, Login, Token Auth, Dashboard, Profile & Projects CRUD, Skill Assessments with Explanations, Skill Gap Analysis & Charts, Career Recommendations, 4-Week Learning Roadmaps, Progress Tracker, PDF Text Extraction & Heuristic Resume Analysis, Profile-Advisor Chat Fallback.
- **Requires `GEMINI_API_KEY` in `backend/.env`:** Live generative responses from `gemini-3.8-flash` inside AI Career Assistant and AI-enhanced Resume Feedback (the integration code via `google-genai` is implemented; live Google API calls were not tested here because no `GEMINI_API_KEY` is configured in the local `.env`).
