# ⚡ QUICK START: SYSTEM ENTRY POINT

**Time to Get Running:** 5 minutes  
**Difficulty:** Beginner-Friendly  
**Status:** Production-Ready

---

## 🎯 30-Second Overview

The `SYSTEM_ENTRY_POINT.py` is your **single command to run everything**:

```bash
python SYSTEM_ENTRY_POINT.py
```

That's it. Everything else is coordinated automatically.

---

## ✅ 5-Minute Setup

### Step 1: Install Dependencies (2 min)

```bash
# Go to project root
cd "c:\01 Pratik\CLG\Projects\AI-Based Digital Municipal Corporation Chatbot System"

# Install Python requirements
pip install fastapi uvicorn httpx python-dotenv pydantic

# Verify installation
python -c "import fastapi; print(f'✅ FastAPI {fastapi.__version__} installed')"
```

### Step 2: Ensure Services Are Running (2 min)

**Terminal 1: Start Backend**
```bash
cd backend
npm install  # if needed
npm start
# Wait for: ✅ Server started successfully!
```

**Terminal 2: Start AI Service**
```bash
cd ai-service
python -m pip install -r requirements.txt  # if needed
python main.py
# Wait for: Application startup complete
```

### Step 3: Start System Orchestrator (1 min)

**Terminal 3: Start System Entry Point**
```bash
cd "c:\01 Pratik\CLG\Projects\AI-Based Digital Municipal Corporation Chatbot System"
python SYSTEM_ENTRY_POINT.py

# You should see:
# ════════════════════════════════════════════════════════════════════════════════
# 🚀 SYSTEM STARTUP INITIATED - Municipal Service Management System
# ════════════════════════════════════════════════════════════════════════════════
# 📋 [1/5] Validating configuration...
# ✅ Configuration validated
# 🔗 [2/5] Initializing service connector...
# ✅ Service connector ready
# 🎨 [3/5] Initializing frontend handler...
# ✅ Frontend handler ready (frontend)
# 🏥 [4/5] Performing initial service health check...
# ✅ backend-api: healthy (45ms)
# ✅ ai-service: healthy (120ms)
# 🎯 [5/5] System ready for requests
# ════════════════════════════════════════════════════════════════════════════════
```

---

## 🎮 Now What? Test It!

### Test 1: Check System Health

```bash
curl http://localhost:3000/health

# Response:
{
  "system_status": "healthy",
  "environment": "development",
  "version": "1.0.0",
  "services": {
    "backend-api": {"status": "healthy", "response_time_ms": 45},
    "ai-service": {"status": "healthy", "response_time_ms": 120}
  }
}
```

### Test 2: View API Documentation

Open in browser:
```
http://localhost:3000/docs
```

You'll see interactive Swagger UI with all available endpoints.

### Test 3: Access Frontend

```
Open: http://localhost:3000
```

The system serves your frontend automatically.

### Test 4: Check System Status

```bash
curl http://localhost:3000/api/v1/status

# Response:
{
  "project": "Municipal Service Management System",
  "version": "1.0.0",
  "uptime_seconds": 3845.123,
  "backend_url": "http://localhost:5000",
  "ai_service_url": "http://localhost:8000"
}
```

---

## 🔗 What's Connected?

When you run the system entry point, it automatically:

| Component | URL | Status Check |
|-----------|-----|--------------|
| **Orchestrator** | http://localhost:3000 | ✅ Running |
| **Backend API** | http://localhost:5000 | ✅ Checked |
| **AI Service** | http://localhost:8000 | ✅ Checked |
| **Database** | PostgreSQL connection | ✅ Validated |
| **Frontend** | Served from /frontend | ✅ Ready |

---

## 📊 Understanding the Startup Output

```
🚀 SYSTEM STARTUP INITIATED                      ← System starting up
════════════════════════════════════════════════════════════════════════════════

📋 [1/5] Validating configuration...             ← Reading .env and settings
✅ Configuration validated                       ← All settings OK

🔗 [2/5] Initializing service connector...       ← Setting up HTTP client
✅ Service connector ready                       ← Ready to talk to services

🎨 [3/5] Initializing frontend handler...        ← Loading frontend files
✅ Frontend handler ready (frontend)             ← Frontend ready to serve

🏥 [4/5] Performing initial service health check...  ← Checking all services
✅ backend-api: healthy (45ms)                   ← Backend responding quickly
✅ ai-service: healthy (120ms)                   ← AI service responding

🎯 [5/5] System ready for requests               ← All systems go!
════════════════════════════════════════════════════════════════════════════════

📍 System: http://0.0.0.0:3000                   ← Where system is listening
📍 API Docs: http://0.0.0.0:3000/docs            ← API documentation
📍 Backend: http://localhost:5000                ← Backend service URL
📍 AI Service: http://localhost:8000             ← AI service URL
════════════════════════════════════════════════════════════════════════════════
```

---

## ⚙️ Configuration (Optional)

Create `.env` file to customize:

```bash
# System Configuration
ENVIRONMENT=development
SYSTEM_HOST=0.0.0.0
SYSTEM_PORT=3000

# Backend Service
BACKEND_HOST=localhost
BACKEND_PORT=5000

# AI Service
AI_SERVICE_HOST=localhost
AI_SERVICE_PORT=8000

# Frontend
FRONTEND_BUILD_DIR=frontend

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5000

# Logging
LOG_LEVEL=INFO
```

---

## 🚨 Common Issues & Quick Fixes

### "Connection refused: Backend not running"

```bash
# Fix: Start backend in another terminal
cd backend && npm start
```

### "Module not found: fastapi"

```bash
# Fix: Install dependencies
pip install fastapi uvicorn httpx python-dotenv
```

### "Frontend not found (404)"

```bash
# Fix: Verify frontend directory exists
ls -la frontend/
```

### "Port 3000 already in use"

```bash
# Fix: Use different port
SYSTEM_PORT=3001 python SYSTEM_ENTRY_POINT.py
```

---

## 📚 Next Steps

1. **Read Full Documentation:** `docs/SYSTEM_ENTRY_POINT_GUIDE.md`
2. **API Documentation:** http://localhost:3000/docs
3. **Backend APIs:** `docs/API_DOCUMENTATION.md`
4. **AI Service:** `ai-service/README.md`
5. **Deployment:** `docs/DEPLOYMENT_GUIDE.md`

---

## 🎓 Architecture Understanding

```
Your Browser
    ↓
SYSTEM_ENTRY_POINT (Port 3000)
    ├─ Serves Frontend (HTML/CSS/JS)
    ├─ Routes to Backend (Port 5000)
    ├─ Routes to AI Service (Port 8000)
    └─ Checks Database (PostgreSQL)
```

Everything goes through the entry point for:
- Unified configuration
- Centralized logging
- Health monitoring
- CORS handling
- Request logging

---

## 💡 Pro Tips

### Tip 1: Monitor in Real-Time

```bash
# Watch system health every 10 seconds
watch -n 10 'curl -s http://localhost:3000/health | jq .system_status'
```

### Tip 2: View Logs While Running

```bash
# In another terminal, tail logs
tail -f logs/system_*.log
```

### Tip 3: Test Backend Directly

```bash
# Bypass entry point, go straight to backend
curl http://localhost:5000/api/health
```

### Tip 4: Debug Mode

```bash
# Run with detailed logging
LOG_LEVEL=DEBUG python SYSTEM_ENTRY_POINT.py
```

---

## ✨ You're All Set!

Your complete system is now:
- ✅ Running on http://localhost:3000
- ✅ Monitoring all services
- ✅ Logging all requests
- ✅ Ready for testing
- ✅ Production-grade

**Start developing! 🚀**

---

**Questions?** Check full docs at `docs/SYSTEM_ENTRY_POINT_GUIDE.md`
