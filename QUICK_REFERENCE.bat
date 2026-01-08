@echo off
REM QUICK REFERENCE - SYSTEM INTERCONNECTION (Windows Batch)
REM Copy this file to check integration status anytime

setlocal enabledelayedexpansion

cls
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║     SYSTEM INTERCONNECTION - QUICK REFERENCE                  ║
echo ║     AI-Based Municipal Chatbot System                         ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

echo 📋 SERVICE STATUS
echo ─────────────────────────────────────────────────────────────────
echo System Entry Point:  http://localhost:3000
echo   └─ Health: curl http://localhost:3000/health
echo.
echo Backend API:         http://localhost:5000
echo   └─ Health: curl http://localhost:5000/health
echo.
echo AI Service:          http://localhost:8000
echo   └─ Health: curl http://localhost:8000/health
echo.

echo 🔗 API ROUTING
echo ─────────────────────────────────────────────────────────────────
echo Backend APIs:        http://localhost:3000/api/*
echo   └─ Routed to:      http://localhost:5000/api/*
echo.
echo AI Service APIs:     http://localhost:3000/ai/*
echo   └─ Routed to:      http://localhost:8000/api/*
echo.

echo 📊 HEALTH MONITORING ENDPOINTS
echo ─────────────────────────────────────────────────────────────────
echo Quick Check:         GET /health
echo Detailed Status:     GET /api/health/detailed
echo Dashboard:           GET /api/health/dashboard
echo Service Status:      GET /api/health/services/serviceName
echo Uptime Stats:        GET /api/health/uptime
echo History:             GET /api/health/history
echo.

echo 🧪 TESTING
echo ─────────────────────────────────────────────────────────────────
echo Integration Tests:   cd backend ^&^& node tests/integration-tests.js
echo.

echo 📄 KEY FILES
echo ─────────────────────────────────────────────────────────────────
echo System Entry Point:  SYSTEM_ENTRY_POINT.py
echo Backend App:         backend\app.js
echo AI Integration:      backend\services\ai-integration.service.js
echo Health Monitoring:   backend\services\health-monitoring.service.js
echo Configuration:       .env (copy from .env.template)
echo Documentation:       SYSTEM_INTERCONNECTION_GUIDE.md
echo Improvements:        IMPROVEMENTS_SUMMARY.md
echo.

echo 🚀 STARTUP COMMANDS
echo ─────────────────────────────────────────────────────────────────
echo Terminal 1 (System Entry Point):
echo   python SYSTEM_ENTRY_POINT.py
echo.
echo Terminal 2 (Backend):
echo   cd backend
echo   npm install
echo   npm start
echo.
echo Terminal 3 (AI Service):
echo   cd ai-service
echo   pip install -r requirements.txt
echo   python main.py
echo.

echo 💾 CONFIGURATION
echo ─────────────────────────────────────────────────────────────────
echo System Port:         SYSTEM_PORT=3000
echo Backend Host:Port:   BACKEND_HOST=localhost, BACKEND_PORT=5000
echo AI Service Host:Port: AI_SERVICE_HOST=localhost, AI_SERVICE_PORT=8000
echo Health Check Every:  HEALTH_CHECK_INTERVAL=30000 (ms)
echo CORS Origins:        CORS_ORIGINS=http://localhost:3000,5000,8000
echo.

echo ✅ INTEGRATION CHECKLIST
echo ─────────────────────────────────────────────────────────────────
echo [ ] Copy .env.template to .env
echo [ ] Update .env with your settings
echo [ ] Start System Entry Point (Terminal 1)
echo [ ] Start Backend API (Terminal 2)
echo [ ] Start AI Service (Terminal 3)
echo [ ] Test: curl http://localhost:3000/health
echo [ ] Test: curl http://localhost:3000/api/health/dashboard
echo [ ] Run: node backend\tests\integration-tests.js
echo [ ] Review: SYSTEM_INTERCONNECTION_GUIDE.md
echo.

echo 🆘 TROUBLESHOOTING
echo ─────────────────────────────────────────────────────────────────
echo Port Already in Use:
echo   netstat -ano ^| findstr :PORT
echo.
echo Service Timeout:
echo   Increase BACKEND_TIMEOUT or AI_SERVICE_TIMEOUT in .env
echo.
echo CORS Error:
echo   Verify CORS_ORIGINS includes all port numbers in .env
echo.
echo AI Service Not Found:
echo   Check logs in logs\ directory
echo   Verify AI models are loaded: cd ai-service ^&^& python main.py
echo.
echo Database Connection Failed:
echo   Ensure DATABASE_URL is correct in .env
echo   SQLite: .\smart_municipal.db
echo   PostgreSQL: postgresql://user:pass@host:port/database
echo.

echo ╔════════════════════════════════════════════════════════════════╗
echo ║  For detailed information, see: SYSTEM_INTERCONNECTION_GUIDE.md║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

pause
