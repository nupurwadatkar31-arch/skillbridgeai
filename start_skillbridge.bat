@echo off
title SkillBridge AI Launcher
echo Starting SkillBridge AI Backend (Flask) and Frontend (Vite)...
start "SkillBridge AI - Flask Backend" cmd /k "cd /d %~dp0backend && .venv\Scripts\python.exe app.py"
timeout /t 2 /nobreak > nul
start "SkillBridge AI - React Frontend" cmd /k "cd /d %~dp0 && npm run dev -- --port 5173"
timeout /t 3 /nobreak > nul
start http://localhost:5173
echo Both servers started! Open http://localhost:5173 in your browser.
