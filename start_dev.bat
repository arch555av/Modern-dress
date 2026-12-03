@echo off
title Modern Dress 2.0 - Local Dev Server Launcher
echo ========================================================
echo   MODERN DRESS 2.0 - AI VIRTUAL FASHION STUDIO
echo ========================================================
echo Starting Modern Dress 2.0 Backend and Frontend services...
echo.

REM Start Backend
start "Modern Dress 2.0 - Backend (FastAPI)" cmd /k "cd /d %~dp0backend && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

REM Wait 2 seconds
timeout /t 2 /nobreak >nul

REM Start Frontend
start "Modern Dress 2.0 - Frontend (Vite)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Services dispatched in separate consoles:
echo  - API:      http://localhost:8000/docs
echo  - Studio:   http://localhost:5173
echo.
echo Press any key to exit this launcher window...
pause >nul
