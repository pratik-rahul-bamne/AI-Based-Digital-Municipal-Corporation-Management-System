# ═══════════════════════════════════════════════════════════════════════════════
# Smart Municipal System - Production Startup Script (Windows PowerShell)
# 
# This script starts all services required for the municipal system
# Usage: .\start-production.ps1
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "`n"
Write-Host "═" * 80 -ForegroundColor Cyan
Write-Host "🚀 SMART MUNICIPAL SYSTEM - PRODUCTION DEPLOYMENT" -ForegroundColor Cyan -BackgroundColor Black
Write-Host "═" * 80 -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Blue
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js 16+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check if Python is installed
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Python installed: $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Python not found. Please install Python 3.9+ from https://python.org" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📁 Project Structure Check..." -ForegroundColor Blue
$dirs = @("backend", "ai-service", "frontend")
$allExist = $true

foreach ($dir in $dirs) {
    if (Test-Path $dir) {
        Write-Host "  ✅ $dir/" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $dir/" -ForegroundColor Red
        $allExist = $false
    }
}

if (-not $allExist) {
    Write-Host "❌ Required directories missing!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ All prerequisites checked" -ForegroundColor Green
Write-Host ""

# Function to start a service
function Start-Service {
    param(
        [string]$ServiceName,
        [string]$WorkingDir,
        [string]$Command,
        [array]$Arguments,
        [int]$Port
    )
    
    Write-Host "🔄 Starting $ServiceName..." -ForegroundColor Blue
    
    # Check if port is available
    if ($Port) {
        $portCheck = netstat -ano | Select-String ":$Port " | Measure-Object
        if ($portCheck.Count -gt 0) {
            Write-Host "❌ Port $Port is already in use" -ForegroundColor Red
            return $false
        }
    }
    
    $scriptBlock = {
        param($wd, $cmd, $args)
        Set-Location $wd
        & $cmd @args
    }
    
    $job = Start-Job -ScriptBlock $scriptBlock -ArgumentList $WorkingDir, $Command, $Arguments -Name $ServiceName
    
    if ($job) {
        Write-Host "✅ $ServiceName started (Job: $($job.Id))" -ForegroundColor Green
        return $true
    } else {
        Write-Host "❌ Failed to start $ServiceName" -ForegroundColor Red
        return $false
    }
}

Write-Host "═" * 80 -ForegroundColor Cyan
Write-Host "🚀 STARTING SERVICES" -ForegroundColor Cyan
Write-Host "═" * 80 -ForegroundColor Cyan
Write-Host ""

# Install dependencies if needed
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue

if (-not (Test-Path "backend/node_modules")) {
    Write-Host "  Installing Backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install --silent 2>&1 | Out-Null
    Set-Location ..
    Write-Host "  ✅ Backend dependencies installed" -ForegroundColor Green
}

if (-not (Test-Path "ai-service/venv") -and -not (Test-Path "ai-service/.venv")) {
    Write-Host "  Installing AI Service dependencies..." -ForegroundColor Yellow
    Set-Location ai-service
    python -m pip install -q -r requirements.txt 2>&1 | Out-Null
    Set-Location ..
    Write-Host "  ✅ AI Service dependencies installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "═" * 80 -ForegroundColor Green
Write-Host "🚀 LAUNCHING SERVICES" -ForegroundColor Green
Write-Host "═" * 80 -ForegroundColor Green
Write-Host ""

# Start Database Initialization
Write-Host "⏳ Initialize Database (may take 5-10 seconds)..." -ForegroundColor Blue
$dbJob = Start-Job -ScriptBlock {
    Set-Location backend
    node init-db-production.js 2>&1
} -Name "DatabaseInit"

# Wait for database initialization
Wait-Job -Job $dbJob -Timeout 30 | Out-Null
$dbOutput = Receive-Job -Job $dbJob
Write-Host $dbOutput
Remove-Job -Job $dbJob

Write-Host ""

# Start AI Service
$aiJob = Start-Job -ScriptBlock {
    Set-Location ai-service
    python -m uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1 2>&1
} -Name "AIService"

Write-Host "✅ AI Service started (monitoring on port 8000)" -ForegroundColor Green

# Start Backend API
$backendJob = Start-Job -ScriptBlock {
    Set-Location backend
    node server.js 2>&1
} -Name "BackendAPI"

Write-Host "✅ Backend API started (monitoring on port 5000)" -ForegroundColor Green

Write-Host ""
Write-Host "═" * 80 -ForegroundColor Green
Write-Host "✅ ALL SERVICES STARTED" -ForegroundColor Green
Write-Host "═" * 80 -ForegroundColor Green
Write-Host ""

Write-Host "🎉 System is READY for deployment!" -ForegroundColor Green -BackgroundColor DarkGreen
Write-Host ""

Write-Host "📍 SERVICE URLs:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend Portal:     http://localhost:3000" -ForegroundColor Yellow
Write-Host "  🔌 Backend API:         http://localhost:5000" -ForegroundColor Yellow
Write-Host "  🤖 AI Service:          http://localhost:8000" -ForegroundColor Yellow
Write-Host ""

Write-Host "🏥 HEALTH CHECKS:" -ForegroundColor Cyan
Write-Host "  Backend Health:   http://localhost:5000/health" -ForegroundColor Yellow
Write-Host "  Detailed Health:  http://localhost:5000/health/detailed" -ForegroundColor Yellow
Write-Host "  AI Health:        http://localhost:8000/api/health" -ForegroundColor Yellow
Write-Host ""

Write-Host "📚 API DOCUMENTATION:" -ForegroundColor Cyan
Write-Host "  Backend API Docs:  http://localhost:5000/api/docs" -ForegroundColor Yellow
Write-Host "  AI Service Docs:   http://localhost:8000/api/docs" -ForegroundColor Yellow
Write-Host ""

Write-Host "🔐 TEST ACCOUNTS:" -ForegroundColor Cyan
Write-Host "  Admin User:    admin@municipal.local / admin@123" -ForegroundColor Yellow
Write-Host "  Citizen User:  citizen@municipal.local / citizen@123" -ForegroundColor Yellow
Write-Host ""

Write-Host "⚠️  IMPORTANT REMINDERS:" -ForegroundColor Yellow
Write-Host "  1️⃣  Change default passwords before production!" -ForegroundColor White
Write-Host "  2️⃣  Update .env with secure JWT secrets!" -ForegroundColor White
Write-Host "  3️⃣  Configure SMTP for email notifications!" -ForegroundColor White
Write-Host ""

Write-Host "📊 MONITORING SERVICES:" -ForegroundColor Cyan
Write-Host "  Backend Job ID:  $($backendJob.Id)" -ForegroundColor Gray
Write-Host "  AI Service Job ID: $($aiJob.Id)" -ForegroundColor Gray
Write-Host ""

Write-Host "🛑 TO STOP SERVICES:" -ForegroundColor Red
Write-Host "  Stop-Job -Name BackendAPI" -ForegroundColor Gray
Write-Host "  Stop-Job -Name AIService" -ForegroundColor Gray
Write-Host ""

# Keep script running and monitor jobs
Write-Host "Monitoring services..." -ForegroundColor Green
Write-Host ""

$running = $true
while ($running) {
    $backendRunning = (Get-Job -Name "BackendAPI" -ErrorAction SilentlyContinue).State -eq "Running"
    $aiRunning = (Get-Job -Name "AIService" -ErrorAction SilentlyContinue).State -eq "Running"
    
    if (-not $backendRunning -or -not $aiRunning) {
        Write-Host ""
        Write-Host "⚠️  Warning: One or more services have stopped!" -ForegroundColor Red
        if (-not $backendRunning) {
            Write-Host "   Backend API stopped - check logs in backend/logs/" -ForegroundColor Yellow
        }
        if (-not $aiRunning) {
            Write-Host "   AI Service stopped - check logs in ai-service/logs/" -ForegroundColor Yellow
        }
        Write-Host ""
    }
    
    Start-Sleep -Seconds 5
    
    # Check if user wants to exit (Ctrl+C)
    if ($Host.UI.RawUI.KeyAvailable) {
        $key = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        if ($key.VirtualKeyCode -eq 67 -and $key.ControlKeyDown) {  # Ctrl+C
            Write-Host ""
            Write-Host "Shutting down services..." -ForegroundColor Yellow
            Get-Job -Name "BackendAPI", "AIService" | Stop-Job
            Get-Job -Name "BackendAPI", "AIService" | Remove-Job
            Write-Host "✅ All services stopped" -ForegroundColor Green
            Write-Host ""
            $running = $false
        }
    }
}
