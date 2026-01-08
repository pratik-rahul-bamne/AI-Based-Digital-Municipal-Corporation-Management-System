# 🔗 SYSTEM INTERCONNECTION & INTEGRATION GUIDE

**Document Version:** 2.0  
**Date:** January 8, 2026  
**Status:** Complete Integration  

---

## 📋 TABLE OF CONTENTS

1. [System Architecture](#system-architecture)
2. [Service Connections](#service-connections)
3. [Data Flow](#data-flow)
4. [API Integration Points](#api-integration-points)
5. [Health Monitoring](#health-monitoring)
6. [Configuration](#configuration)
7. [Testing & Verification](#testing--verification)
8. [Troubleshooting](#troubleshooting)

---

## 🏗️ SYSTEM ARCHITECTURE

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                             │
│                    (http://localhost:3000)                        │
└──────────────────────────┬───────────────────────────────────────┘
                           │
           ┌───────────────▼───────────────┐
           │  SYSTEM ENTRY POINT (FastAPI) │
           │  Port 3000 - Orchestrator     │
           │  • Frontend serving           │
           │  • API proxying               │
           │  • Health monitoring          │
           └───────────┬───────────────┬───┘
                       │               │
       ┌───────────────▼──────┐  ┌─────▼──────────────┐
       │   BACKEND API        │  │   AI SERVICE       │
       │  (Node.js/Express)   │  │ (Python/FastAPI)   │
       │  Port 5000           │  │ Port 8000          │
       │  • Authentication    │  │ • Chatbot          │
       │  • Complaints        │  │ • Sentiment        │
       │  • Notices           │  │ • Prediction       │
       │  • Certificates      │  │ • Analytics        │
       │  • Feedback          │  │ • Translation      │
       │  • Health checks     │  │ • Health checks    │
       └────────────┬─────────┘  └────────┬───────────┘
                    │                    │
              ┌─────▼────────┬──────────▼────┐
              │  SQLite/     │  AI Models    │
              │  PostgreSQL  │  & Data       │
              └──────────────┴───────────────┘
```

---

## 🔗 SERVICE CONNECTIONS

### 1. Frontend → System Entry Point
- **Protocol:** HTTP/HTTPS
- **Port:** 3000
- **Path:** `/` (SPA routing)
- **Features:**
  - Automatic frontend serving
  - Single page application support
  - Static asset serving

### 2. System Entry Point → Backend API
- **Protocol:** HTTP
- **Port:** 5000
- **Path Prefix:** `/api/*`
- **Features:**
  - Request proxying
  - Header forwarding
  - Authentication passthrough
  - Timeout handling (30s default)
  - Retry logic

### 3. System Entry Point → AI Service
- **Protocol:** HTTP
- **Port:** 8000
- **Path Prefix:** `/ai/*`
- **Features:**
  - Request proxying
  - Response relay
  - Timeout handling (30s default)
  - Error handling

### 4. Backend API ↔ AI Service
- **Mode:** Direct communication via HTTP
- **Uses:** axios library with retry logic
- **Integration Service:** `ai-integration.service.js`
- **Features:**
  - Automatic retries (3 attempts)
  - Exponential backoff
  - Health checks

### 5. Backend API → Database
- **Protocol:** SQL
- **Options:** 
  - SQLite (local development)
  - PostgreSQL (production)
- **ORM:** Sequelize
- **Features:**
  - Connection pooling
  - Query logging
  - Health verification

---

## 📊 DATA FLOW

### Complaint Creation Flow
```
1. Frontend → POST /api/complaints
   ↓
2. System Entry Point → proxies to Backend
   ↓
3. Backend API → authenticates request
   ↓
4. Backend API → saves complaint to database
   ↓
5. Backend API → calls AI Service for analysis
   ↓
6. AI Service → analyzes sentiment & predicts issues
   ↓
7. Backend API → stores AI analysis results
   ↓
8. Backend API → returns response to frontend
```

### Chat Message Flow
```
1. Frontend → POST /api/chatbot/chat
   ↓
2. System Entry Point → proxies to Backend
   ↓
3. Backend → forwards to AI Service
   ↓
4. AI Service → processes with chatbot model
   ↓
5. AI Service → returns response
   ↓
6. Backend → logs interaction & stores metadata
   ↓
7. Backend → returns response to frontend
```

### Health Check Flow
```
1. Any component → GET /health
   ↓
2. System Entry Point → checks all services
   ↓
3. Checks Backend Health
4. Checks AI Service Health
5. Checks Database Health
   ↓
6. Returns aggregated status
```

---

## 🔌 API INTEGRATION POINTS

### Authentication
- **Endpoint:** `POST /api/auth/login`
- **Flow:** Frontend → System Entry Point → Backend
- **Token Storage:** localStorage (frontend)
- **Header Injection:** Automatic via FrontendAPI

### Complaints Management
- **Create:** `POST /api/complaints`
- **List:** `GET /api/complaints`
- **Get Details:** `GET /api/complaints/:id`
- **Update Status:** `PUT /api/complaints/:id/status`
- **AI Enhancement:** Automatic sentiment & prediction analysis

### Notices Management
- **List:** `GET /api/notices`
- **Get Details:** `GET /api/notices/:id`

### Certificates
- **List:** `GET /api/certificates`
- **Create:** `POST /api/certificates`
- **Verify:** `GET /api/certificates/:id/verify`

### AI Service Endpoints
- **Chatbot:** `POST /ai/api/chatbot/chat`
- **Sentiment:** `POST /ai/api/sentiment/analyze`
- **Prediction:** `POST /ai/api/prediction/predict`
- **Analytics:** `GET /ai/api/analytics/dashboard`
- **Translation:** `POST /ai/api/translation/translate`

### Health & Status
- **System Health:** `GET /health`
- **Backend Health:** `GET /api/health`
- **AI Health:** `GET /ai/health`
- **Dashboard:** `GET /api/health/dashboard`
- **Service Status:** `GET /api/health/services/:serviceName`

---

## ✅ HEALTH MONITORING

### Monitoring Service
- **File:** `backend/services/health-monitoring.service.js`
- **Interval:** 30 seconds (configurable)
- **Checks:**
  - Backend API responsiveness
  - AI Service availability
  - Database connectivity

### Health Endpoints
1. **Quick Check:** `/api/health`
   - Returns overall status in <1s

2. **Detailed Check:** `/api/health/detailed`
   - Includes response times for each service

3. **Dashboard:** `/api/health/dashboard`
   - Full metrics with uptime statistics

4. **Service-specific:** `/api/health/services/:serviceName`
   - Status of individual service

5. **Uptime Stats:** `/api/health/uptime`
   - 24h and 7d uptime percentages

---

## ⚙️ CONFIGURATION

### Environment Variables
All services are configured via `.env` file:

```env
# System Entry Point
ENVIRONMENT=development
SYSTEM_HOST=0.0.0.0
SYSTEM_PORT=3000
DEBUG=true

# Backend Service
BACKEND_HOST=localhost
BACKEND_PORT=5000
BACKEND_TIMEOUT=30

# AI Service
AI_SERVICE_HOST=localhost
AI_SERVICE_PORT=8000
AI_SERVICE_TIMEOUT=30

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5000,http://localhost:8000

# Logging
LOG_LEVEL=INFO
LOG_DIR=logs

# Health Monitoring
HEALTH_CHECK_INTERVAL=30000
```

### Service Configuration Files

**Frontend:** `frontend/assets/js/unified-api-config.js`
- Centralized API configuration
- Backward compatible with existing API

**Backend:** `backend/app.js`
- Service integration middleware
- Health monitoring setup
- AI integration routes

**AI Service:** `ai-service/main.py`
- FastAPI configuration
- CORS setup
- Model initialization

**System Entry Point:** `SYSTEM_ENTRY_POINT.py`
- Proxy configuration
- Frontend serving
- Health check aggregation

---

## 🧪 TESTING & VERIFICATION

### Integration Tests
Run integration tests to verify all connections:

```bash
# In backend directory
node tests/integration-tests.js
```

**Tests cover:**
1. System Entry Point accessibility
2. Backend API connectivity
3. AI Service availability
4. Proxy routing (/api/*, /ai/*)
5. Auth endpoint accessibility
6. Complaint endpoint accessibility
7. Health monitoring functionality

### Manual Testing

**Test Backend Health:**
```bash
curl http://localhost:5000/health
```

**Test AI Service Health:**
```bash
curl http://localhost:8000/health
```

**Test System Entry Point:**
```bash
curl http://localhost:3000/health
```

**Test API Proxy:**
```bash
curl http://localhost:3000/api/health
```

**Test AI Proxy:**
```bash
curl http://localhost:3000/ai/health
```

---

## 🔧 TROUBLESHOOTING

### Problem: "AI Service Unavailable"

**Cause:** AI service not running or unreachable

**Solution:**
1. Check if port 8000 is in use: `lsof -i :8000` (Mac/Linux) or `netstat -ano | findstr :8000` (Windows)
2. Restart AI service: `cd ai-service && python main.py`
3. Check network connectivity between ports

### Problem: "Backend API Timeout"

**Cause:** Backend service not responding within timeout

**Solution:**
1. Check if port 5000 is in use
2. Verify backend dependencies: `npm install`
3. Check database connection
4. Increase timeout in `.env`: `BACKEND_TIMEOUT=60`

### Problem: "CORS Error on Frontend"

**Cause:** Cross-origin request blocked

**Solution:**
1. Verify CORS_ORIGINS in `.env` includes frontend port
2. Restart services after changing CORS config
3. Check browser console for specific error details

### Problem: "Proxy Route Not Working"

**Cause:** System Entry Point not forwarding correctly

**Solution:**
1. Verify SYSTEM_PORT=3000 in `.env`
2. Check that backend and AI services URLs are correct
3. Restart System Entry Point: `python SYSTEM_ENTRY_POINT.py`

### Problem: "Health Check Failing"

**Cause:** One or more services is down

**Solution:**
1. Check individual service health: `/api/health/services/:serviceName`
2. Review logs in `logs/` directory
3. Verify database is running
4. Ensure AI models are loaded

---

## 🚀 STARTING ALL SERVICES

### Option 1: Single Command (Recommended)
```bash
python SYSTEM_ENTRY_POINT.py
# This starts everything through the orchestrator
```

### Option 2: Manual Startup (3 Terminals)

**Terminal 1 - Database & Backend:**
```bash
cd backend
npm install
node server.js
```

**Terminal 2 - AI Service:**
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

**Terminal 3 - System Entry Point:**
```bash
pip install fastapi uvicorn httpx python-dotenv
python SYSTEM_ENTRY_POINT.py
```

---

## ✨ KEY IMPROVEMENTS MADE

1. **Unified Proxy Routing** - All APIs routed through single entry point
2. **Service Integration** - Backend can call AI service directly
3. **Health Monitoring** - Real-time service status tracking
4. **Middleware Layer** - Service integration middleware for enhanced connectivity
5. **Comprehensive Logging** - Unified logger across all services
6. **Error Handling** - Graceful degradation when services unavailable
7. **Automatic Retry** - Transient failures automatically retried
8. **Dashboard** - Real-time health status dashboard
9. **Configuration** - Centralized environment configuration
10. **Testing** - Integration tests for verification

---

## 📞 SUPPORT

For issues or questions:
1. Check logs in `logs/` directory
2. Review this integration guide
3. Run integration tests: `node backend/tests/integration-tests.js`
4. Check individual service health endpoints
5. Review environment configuration in `.env`

