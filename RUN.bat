@echo off
REM ═══════════════════════════════════════════════════════════════════════════════
REM SMART MUNICIPAL SYSTEM - STARTUP BATCH FILE
REM Easy one-click execution for Windows
REM ═══════════════════════════════════════════════════════════════════════════════

cls
echo.
echo ════════════════════════════════════════════════════════════════════════════════
echo   SMART MUNICIPAL SYSTEM STARTUP
echo   Click to start the system
echo ════════════════════════════════════════════════════════════════════════════════
echo.

REM Set environment variables
set PYTHONIOENCODING=utf-8
set NODE_ENV=production

REM Change to project directory
cd /d "%~dp0"

REM Start the system
echo Starting system... Please wait
echo.

node RUN.js

REM Keep console open if there's an error
if errorlevel 1 (
    echo.
    echo System exited with an error. Press any key to close.
    pause
)
