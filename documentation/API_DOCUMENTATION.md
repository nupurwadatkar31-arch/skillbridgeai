# SkillBridge AI — REST API Documentation

Base URL (via Vite proxy): `/api`  
Direct Flask Backend URL: `http://127.0.0.1:5000/api`

All protected endpoints require the HTTP header:

```http
Authorization: Bearer <token>
```

---

## 1. Health Check

### `GET /api/health`
- **Auth:** Public
- **Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "service": "SkillBridge AI Flask Backend"
  }
  ```

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "fullName": "Priya Nair",
    "email": "priya@college.edu",
    "password": "TestPassword123",
    "educationLevel": "Bachelor of Technology (B.Tech / B.E.)",
    "collegeName": "State Engineering College"
  }
  ```
- **Response (`201 Created`):** Returns `{ "message", "token", "user" }` and seeds starter skills, a template project, and a 4-week roadmap.

### `POST /api/auth/login`
- **Auth:** Public
- **Request Body:** `{ "email": "...", "password": "..." }`
- **Response (`200 OK`):** Returns `{ "message", "token", "user" }`. Returns `401` on invalid credentials.

### `GET /api/auth/me`
- **Auth:** Bearer Token Required
- **Response (`200 OK`):** Returns `{ "user": { ...profile } }`.

---

## 3. Profile, Skills, Projects & Settings (`/api`)

### `GET /api/profile`
- **Auth:** Required
- **Response (`200 OK`):** Full student profile including `currentSkills`, `projects`, and `settings`.

### `PUT /api/profile`
- **Auth:** Required
- **Request Body:** Any subset of `fullName`, `educationLevel`, `collegeName`, `major`, `graduationYear`, `location`, `targetRole`, `bio`, `careerInterests`.

### `POST /api/profile/skills`
- **Auth:** Required
- **Request Body:** `{ "name": "APIs & Flask", "score": 78, "level": "Intermediate" }`

### `DELETE /api/profile/skills/<skill_name>`
- **Auth:** Required
- **Response (`200 OK`):** Updated `{ "profile": ... }`.

### `POST /api/profile/projects`
- **Auth:** Required
- **Request Body:** `{ "title": "Flask API Demo", "role": "Personal Project", "period": "2026", "summary": "...", "tools": ["Python", "Flask"] }`
- **Response (`201 Created`):** Updated `{ "profile": ... }`.

### `DELETE /api/profile/projects/<project_id>`
- **Auth:** Required (scoped to authenticated user)

### `PUT /api/settings`
- **Auth:** Required
- **Request Body:** `{ "preferredRole", "weeklyGoalHours", "experienceLevel", "weeklyDigest", "roadmapReminders", "assessmentAlerts" }`

---

## 4. AI Resume Analyzer (`/api/resume`)

### `POST /api/resume/analyze`
- **Auth:** Required
- **Content-Type:** `multipart/form-data`
- **Fields:** `resume` (`.pdf` file, max 5 MB), `targetRole` (optional string)
- **Response (`200 OK`):**
  ```json
  {
    "analysis": {
      "filename": "resume.pdf",
      "pageCount": 1,
      "wordCount": 240,
      "targetRole": "Python Developer",
      "matchScore": 67,
      "extractedSkills": ["Python", "SQL", "Git & GitHub"],
      "missingSkills": ["APIs & Flask", "Problem Solving"],
      "summary": "Scanned 1 page(s)...",
      "details": {
        "education": "...",
        "experience": ["..."],
        "projects": ["..."],
        "strengths": ["..."],
        "weaknesses": ["..."],
        "suggestions": ["..."],
        "careerSuitability": "...",
        "aiFeedback": "...",
        "aiMode": "gemini-ai | heuristic-parser",
        "aiConfigured": true,
        "aiNotice": null
      }
    }
  }
  ```
- **Errors:** `400` (missing/non-PDF/invalid header), `413` (> 5 MB), `422` (image-only PDF with no selectable text).

### `GET /api/resume/history`
- **Auth:** Required
- **Response (`200 OK`):** Up to 5 most recent saved resume analyses.

---

## 5. Skill Assessments (`/api/assessments`)

### `GET /api/assessments`
- **Auth:** Required
- **Response (`200 OK`):** List of available quizzes and the student's `latestAttempt`.

### `GET /api/assessments/<assessment_id>`
- **Auth:** Required
- **Response (`200 OK`):** Assessment metadata and questions (answer indices omitted).

### `POST /api/assessments/<assessment_id>/submit`
- **Auth:** Required
- **Request Body:** `{ "answers": { "py-1": 1, "py-2": 1, ... } }`
- **Response (`200 OK`):** `{ "result": { "score", "correctAnswers", "totalQuestions", "level", "review": [...] } }`.

---

## 6. Dashboard, Skill Gap, Careers, Roadmap & Progress (`/api`)

### `GET /api/dashboard`
- **Auth:** Required — Returns `profile` and `overview` KPIs + `recentActivity`.

### `GET /api/skill-gap?role=<role_id_or_title>`
- **Auth:** Required — Returns `role`, `matchPercentage`, `skills`, `metSkills`, `weakSkills`, `missingSkills`, `gapSkills`, `recommendedTopics`.

### `GET /api/careers`
- **Auth:** Required — Returns ranked `careers` with `whySuitable`, `requiredSkills`, `matchedSkills`, `missingSkills`, and `nextSteps`.

### `GET /api/roadmap`
- **Auth:** Required — Returns `{ "targetRole", "weeks" }`.

### `POST /api/roadmap/generate`
- **Auth:** Required — Body `{ "role": "Python Developer" }` regenerates 4-week milestones in SQLite.

### `PATCH /api/roadmap/<item_id>/toggle`
- **Auth:** Required — Toggles milestone completion and returns updated `weeks`.

### `GET /api/progress`
- **Auth:** Required — Returns `weeklyHours`, `completedSkills`, `pendingSkills`, `achievements`, `totalCompletedHours`.

---

## 7. AI Career Assistant (`/api/assistant`)

### `GET /api/assistant/status`
- **Auth:** Required — Returns `{ "configured": bool, "model": "gemini-3.8-flash" }`.

### `POST /api/assistant/chat`
- **Auth:** Required
- **Request Body:** `{ "message": "Which career is suitable for me?", "history": [] }`
- **Response (`200 OK`):** `{ "reply": "...", "mode": "gemini-ai | profile-advisor", "model": "...", "aiConfigured": bool, "notice": "..." }`.
