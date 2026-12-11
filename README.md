# SkillBridge AI — Intelligent Skill Gap Analysis & Career Guidance System

> **"Bridge Your Skills. Build Your Future."**

SkillBridge AI is a full-stack career development and skill gap analysis platform built with **React + Vite**, **Python Flask**, **SQLite**, and **Google Gemini AI**.

## Project Structure

```text
skillgap-ai/
├── backend/
│   ├── app.py              # Flask app factory, CORS, error handlers
│   ├── config.py           # Database path, upload limits, runtime secret loader
│   ├── db.py               # SQLite schema & safe additive migrations
│   ├── auth_utils.py       # Password hashing & signed Bearer token guard
│   ├── career_catalog.py   # Career roles, PDF skill keywords, quiz bank, roadmaps
│   ├── gemini_service.py   # Google Gemini SDK wrapper (gemini-3.8-flash)
│   ├── services.py         # Skill gap, career matching & profile serialization
│   ├── test_api.py         # Automated backend API test suite
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variable template
├── documentation/          # Full technical & college project documentation
└── src/
    ├── components/         # Reusable UI components
    ├── context/            # AuthContext & useAuth hook
    ├── layout/             # DashboardLayout & AuthLayout
    ├── pages/              # Landing, Auth, and all 10 Dashboard pages
    ├── routes/             # Public and protected React Router routes
    ├── services/           # Centralized fetch API client
    └── styles/             # Modular CSS stylesheets
```

## Quick Start (Windows PowerShell)

### 1. Configure Gemini AI (Optional for Live LLM, Required for Gemini Mode)

Copy `backend\.env.example` to `backend\.env` and paste your key:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-3.8-flash
```

Without a key, SkillBridge AI safely falls back to its built-in SQLite profile advisor and heuristic resume parser.

### 2. Start the Flask Backend (Terminal 1)

```powershell
cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai\backend
.\.venv\Scripts\python.exe app.py
```

### 3. Start the React Frontend (Terminal 2)

```powershell
cd C:\Users\DELL\.gemini\antigravity\scratch\skillgap-ai
npm run dev
```

Open `http://localhost:5173/` in your browser. See [documentation/README.md](documentation/README.md) for detailed installation and technical guides.
