# ═══════════════════════════════════════════════════════════════════════════════
# SMART MUNICIPAL SYSTEM - STARTUP POWERSHELL SCRIPT
# Easy execution for Windows PowerShell
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  SMART MUNICIPAL SYSTEM STARTUP" -ForegroundColor Cyan
Write-Host "  AI-Based Digital Municipal Corporation Chatbot System" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Set environment variables
$env:PYTHONIOENCODING = "utf-8"
$env:NODE_ENV = "production"

# Change to project directory
Set-Location $PSScriptRoot

# Display startup information
Write-Host "System Location: $PSScriptRoot" -ForegroundColor Yellow
Write-Host ""
Write-Host "Starting system... This may take 30 seconds." -ForegroundColor Yellow
Write-Host ""

# Start the system
& node RUN.js

# If error occurred, wait for user
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "System exited with error code: $LASTEXITCODE" -ForegroundColor Red
    Write-Host "Press any key to close..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}
