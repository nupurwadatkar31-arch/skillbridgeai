# SkillBridge AI — Technical Overview & Setup Guide

**Full Title:** Intelligent Skill Gap Analysis & Career Guidance System  
**Tagline:** *"Bridge Your Skills. Build Your Future."*

---

## 1. Project Overview

SkillBridge AI helps college students and fresh graduates bridge the gap between academic coursework and industry job requirements. Using a unified React + Flask + SQLite + Google Gemini AI architecture, students can track skills, evaluate PDF resumes, take skill assessments, inspect visual skill-gap charts, explore career recommendations, follow 4-week learning roadmaps, and chat with an AI Career Assistant.

## 2. Objectives

1. Provide a clean, centralized student profile tracking education, skills, interests, and projects.
2. Parse uploaded PDF resumes and identify extracted skills, strengths, weaknesses, and missing competencies.
3. Quantify skill gaps against real entry-level roles with visual Chart.js comparisons.
4. Recommend suitable career paths based on skills, education, interests, projects, and assessment scores.
5. Generate structured 4-week learning roadmaps with topics, exercises, mini-projects, and progress tracking.
6. Deliver personalized career and interview guidance powered by Google Gemini AI (`google-genai` SDK) with safe backend-only API key management.

## 3. Core Features

- **Authentication & Security:** Student registration, login, PBKDF2/scrypt password hashing, and signed Bearer tokens.
- **Student Dashboard:** Live career readiness score, skill count, completed goals, recommended role, and activity timeline.
- **My Profile & Portfolio:** Editable academic profile, career interests, skill inventory, and Add/Delete project management.
- **AI Resume Analyzer:** Drag-and-drop `.pdf` upload, `pypdf` text extraction, keyword skill matching, and Gemini-powered structured feedback (with heuristic fallback when no API key is set).
- **Interactive Skill Assessments:** Category-filtered quizzes with instant backend grading, SQLite skill score updates, and per-question answer explanations.
- **Skill Gap Analysis:** Role selector comparing current, weak, and missing skills with Chart.js bar charts, improvement priorities, and recommended study topics.
- **Career Recommendations:** Ranked career roles showing *why it is suitable*, required skills, missing skills, and suggested next steps.
- **Learning Roadmap & Progress Tracker:** Role-specific 4-week plans with completion persistence, weekly study-hour line charts, and achievement badges.
- **AI Career Assistant:** Multi-turn chat interface backed by `gemini-3.8-flash` (or SQLite profile advisor fallback when unconfigured).

## 4. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, Vite 8, React Router 7, CSS3, Lucide React, Chart.js (`react-chartjs-2`) |
| Backend | Python 3.9, Flask 3.1, Flask-CORS, Werkzeug, `itsdangerous`, `pypdf` |
| Database | SQLite (`backend/instance/skillgap.db`) |
| AI SDK | Official Google GenAI SDK (`google-genai`), model `gemini-3.8-flash` |

## 5. Installation

### Backend Setup

```powershell
cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Frontend Setup

```powershell
cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai
npm install
```

## 6. Gemini API Configuration

1. Obtain an API key from Google AI Studio (`https://aistudio.google.com/apikey`).
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `GEMINI_API_KEY=<your-key>` and `GEMINI_MODEL=gemini-3.8-flash` inside `backend/.env`.
4. Never place API keys inside `src/` or commit `backend/.env` to version control.

## 7. Startup Instructions

1. **Terminal 1 (Backend):**
   ```powershell
   cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai\backend
   .\.venv\Scripts\python.exe app.py
   ```
   Runs at `http://127.0.0.1:5000`.
2. **Terminal 2 (Frontend):**
   ```powershell
   cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai
   npm run dev
   ```
   Runs at `http://localhost:5173` and proxies `/api/*` requests to Flask on port `5000`.
