# Run this on Windows PowerShell to create venv, install deps and run the prototype
set -e
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Push-Location $root

Write-Host "Creating Python virtual environment .venv (if missing)..."
if (-not (Test-Path .venv)) {
    python -m venv .venv
}
Write-Host "Activating virtual environment..."
. .\.venv\Scripts\Activate.ps1

Write-Host "Installing dependencies from requirements.txt (may take a few minutes)..."
pip install --upgrade pip
pip install -r requirements.txt

Write-Host "To run the Phase 1 prototype using webcam:"
Write-Host "python .\src\main.py --source 0"
Write-Host "Or with a video file:"
Write-Host "python .\src\main.py --source path\to\video.mp4"

Pop-Location
