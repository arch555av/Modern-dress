<#
.SYNOPSIS
    Starts Modern Dress 2.0 Backend (FastAPI) and Frontend (Vite) concurrently.
#>

Write-Host "========================================================" -ForegroundColor Yellow
Write-Host "  MODERN DRESS 2.0 — AI VIRTUAL FASHION STUDIO" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Yellow
Write-Host "Launching local development services..." -ForegroundColor Cyan

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Start Backend in new process
$backendPath = Join-Path $ScriptDir "backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPath'; uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

Start-Sleep -Seconds 2

# 2. Start Frontend in new process
$frontendPath = Join-Path $ScriptDir "frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; npm run dev"

Write-Host ""
Write-Host "Atelier Services Started:" -ForegroundColor Green
Write-Host " - REST API / OpenAPI Documentation: http://localhost:8000/docs" -ForegroundColor Gray
Write-Host " - Frontend Fashion Studio (Vite):    http://localhost:5173" -ForegroundColor Gray
Write-Host ""
Write-Host "Admin Credentials (seeded):" -ForegroundColor White
Write-Host " - Email:    admin@moderndress.ai" -ForegroundColor DarkGray
Write-Host " - Password: AdminPassword123!" -ForegroundColor DarkGray
Write-Host ""
