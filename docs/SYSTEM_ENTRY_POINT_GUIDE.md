# 🚀 SYSTEM ENTRY POINT DOCUMENTATION

**File:** `SYSTEM_ENTRY_POINT.py`  
**Version:** 1.0.0  
**Status:** Production-Ready  
**Last Updated:** January 7, 2026

---

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Component Breakdown](#component-breakdown)
4. [Configuration](#configuration)
5. [Running the System](#running-the-system)
6. [API Endpoints](#api-endpoints)
7. [Health Check Response](#health-check-response)
8. [Monitoring & Logging](#monitoring--logging)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 OVERVIEW

The `SYSTEM_ENTRY_POINT.py` is a **production-grade orchestration controller** that serves as the single entry point for the entire AI-Powered Municipal Service Management System.

### Key Responsibilities

✅ **Frontend Serving** — Static SPA with intelligent routing  
✅ **Backend Proxying** — Routes requests to Node.js REST APIs  
✅ **AI Service Integration** — Coordinates Python ML/NLP services  
✅ **Health Monitoring** — Real-time service health checks  
✅ **API Documentation** — Auto-generated Swagger/OpenAPI docs  
✅ **Centralized Logging** — Complete audit trail of operations  
✅ **Graceful Lifecycle** — Clean startup/shutdown sequences  

---

## 🏗️ ARCHITECTURE

```
                    ┌─────────────────────────┐
                    │  SYSTEM_ENTRY_POINT    │
                    │    (FastAPI + Async)   │
                    └────────────┬────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
   ┌─────────────┐        ┌──────────────┐       ┌───────────────┐
   │  Frontend   │        │  Backend     │       │  AI Service   │
   │  SPA/HTML   │        │  Node.js     │       │  Python       │
   │  (Port 80)  │        │  (Port 5000) │       │  (Port 8000)  │
   └─────────────┘        └──────────────┘       └───────────────┘
        │                        │                        │
        └────────────────────────┼────────────────────────┘
                                 │
                        ┌────────▼────────┐
                        │   PostgreSQL    │
                        │   (Database)    │
                        └─────────────────┘
```

---

## 🔧 COMPONENT BREAKDOWN

### 1. **SystemConfig** - Configuration Management
**Purpose:** Centralized configuration loader using environment variables

**Key Attributes:**
```python
ENVIRONMENT         # 'development' or 'production'
SYSTEM_HOST        # Server bind address (default: 0.0.0.0)
SYSTEM_PORT        # Server port (default: 3000)
BACKEND_URL        # Backend service URL (http://localhost:5000)
AI_SERVICE_URL     # AI service URL (http://localhost:8000)
FRONTEND_BUILD_DIR # Frontend static files directory
CORS_ORIGINS       # Comma-separated list of allowed origins
LOG_LEVEL          # Logging verbosity (INFO, DEBUG, ERROR)
```

**Features:**
- Environment variable override support
- Configuration validation at startup
- Graceful defaults for all settings

---

### 2. **ServiceConnector** - Service Communication Hub
**Purpose:** Manages HTTP connections and health checks for external services

**Key Methods:**

```python
async initialize()
    # Initialize HTTP client pool
    
async shutdown()
    # Gracefully close all connections
    
async check_service_health(service_name, url, timeout)
    # Check individual service health with response time metrics
    # Returns: ServiceHealth object
    
async check_all_services()
    # Perform parallel health checks on all services
    # Returns: Dict[service_name, ServiceHealth]
    
async proxy_request(service_url, path, method, **kwargs)
    # Forward requests to external services with error handling
```

**Features:**
- Async HTTP client pool
- Parallel health checks
- Response time tracking
- Automatic failure handling
- Connection pooling

---

### 3. **FrontendHandler** - SPA Static File Serving
**Purpose:** Intelligent serving of frontend static files with SPA routing

**Key Methods:**

```python
async serve_file(file_path)
    # Serve static file from frontend directory
    # Falls back to index.html for SPA routing
    # Returns: FileResponse with proper cache headers
```

**Features:**
- Automatic SPA routing fallback
- Proper cache control headers
- 404 handling
- Static asset optimization

---

### 4. **SystemOrchestrator** - Lifecycle Management
**Purpose:** Coordinates system startup, shutdown, and ongoing health monitoring

**Startup Sequence:**
```
1. Validate configuration
2. Initialize service connector
3. Initialize frontend handler
4. Perform initial health check
5. Log system ready status
```

**Key Methods:**

```python
async startup()
    # Execute 5-step system initialization
    # Validates all services before marking ready
    
async shutdown()
    # Graceful shutdown with resource cleanup
    
async get_system_health()
    # Generate comprehensive health report
```

---

### 5. **RequestLoggingMiddleware** - Request/Response Tracking
**Purpose:** Comprehensive logging of all HTTP traffic

**Features:**
- Request method and path logging
- Client IP tracking
- Response status codes
- Request duration tracking
- Error logging with stack traces

---

## ⚙️ CONFIGURATION

### Environment Variables

Create a `.env` file in the project root:

```dotenv
# System Configuration
ENVIRONMENT=development
SYSTEM_HOST=0.0.0.0
SYSTEM_PORT=3000
SYSTEM_RELOAD=true

# Backend Service
BACKEND_HOST=localhost
BACKEND_PORT=5000
BACKEND_TIMEOUT=30

# AI Service
AI_SERVICE_HOST=localhost
AI_SERVICE_PORT=8000
AI_SERVICE_TIMEOUT=30

# Frontend
FRONTEND_BUILD_DIR=frontend
FRONTEND_FALLBACK=frontend/index.html

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/smart_municipal
DATABASE_POOL_SIZE=5

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5000

# Logging
LOG_LEVEL=INFO
LOG_DIR=logs
```

### Configuration Validation

The system validates:
- ✅ Frontend directory exists
- ✅ Environment variables are properly set
- ✅ Service URLs are accessible
- ✅ Log directory can be created

---

## 🚀 RUNNING THE SYSTEM

### Prerequisites

```bash
# Install Python 3.8+
python --version

# Install dependencies
pip install fastapi uvicorn httpx python-dotenv pydantic

# Ensure backend is running
cd backend && npm install && npm start
# Terminal 2: cd ai-service && python main.py
```

### Option 1: Direct Execution

```bash
# Run the system entry point
python SYSTEM_ENTRY_POINT.py

# Output:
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
# 📍 System: http://0.0.0.0:3000
# 📍 API Docs: http://0.0.0.0:3000/docs
# 📍 Backend: http://localhost:5000
# 📍 AI Service: http://localhost:8000
# ════════════════════════════════════════════════════════════════════════════════
```

### Option 2: Using Uvicorn CLI

```bash
uvicorn SYSTEM_ENTRY_POINT:app --host 0.0.0.0 --port 3000 --reload
```

### Option 3: Using Docker (Production)

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "SYSTEM_ENTRY_POINT:app", "--host", "0.0.0.0", "--port", "3000"]
```

```bash
docker build -t municipal-system .
docker run -p 3000:3000 \
    -e BACKEND_URL=http://backend:5000 \
    -e AI_SERVICE_URL=http://ai-service:8000 \
    municipal-system
```

---

## 📡 API ENDPOINTS

### System Endpoints

#### 1. Root Endpoint
```
GET /
```
Returns welcome message and navigation links.

**Response:**
```json
{
  "message": "Welcome to Municipal Service Management System",
  "docs": "/docs",
  "health": "/health",
  "status": "/api/v1/status"
}
```

---

#### 2. Health Check
```
GET /health
GET /api/v1/health
```
Returns real-time system health status with all service checks.

---

#### 3. System Status
```
GET /api/v1/status
```
Returns detailed system information and uptime.

**Response:**
```json
{
  "project": "Municipal Service Management System",
  "version": "1.0.0",
  "environment": "development",
  "started_at": "2026-01-07T18:30:45.123456",
  "uptime_seconds": 3600,
  "backend_url": "http://localhost:5000",
  "ai_service_url": "http://localhost:8000",
  "frontend_dir": "frontend"
}
```

---

#### 4. API Documentation
```
GET /docs
GET /redoc
```
Interactive Swagger UI and ReDoc documentation.

---

### Frontend Routes

All other routes are served from the `frontend/` directory with intelligent SPA routing:

```
GET /index.html     → Serves frontend home
GET /pages/*        → Serves frontend pages
GET /assets/*       → Serves static assets (CSS, JS, images)
GET /anything-else  → Falls back to index.html (SPA routing)
```

---

## 📊 HEALTH CHECK RESPONSE

### Full Health Response Example

```json
{
  "system_status": "healthy",
  "environment": "development",
  "version": "1.0.0",
  "timestamp": "2026-01-07T18:35:22.456789",
  "uptime_seconds": 3845.123,
  "services": {
    "backend-api": {
      "name": "backend-api",
      "status": "healthy",
      "response_time_ms": 45.23,
      "url": "http://localhost:5000",
      "timestamp": "2026-01-07T18:35:22.456789"
    },
    "ai-service": {
      "name": "ai-service",
      "status": "healthy",
      "response_time_ms": 120.45,
      "url": "http://localhost:8000",
      "timestamp": "2026-01-07T18:35:22.456789"
    }
  },
  "message": "System is healthy | All services operational"
}
```

### System Status Indicators

| Status | Meaning | Action |
|--------|---------|--------|
| **healthy** | All services running | ✅ No action needed |
| **degraded** | Some services slow/warning | ⚠️ Monitor carefully |
| **critical** | Service unavailable | 🔴 Immediate attention |

---

## 📝 MONITORING & LOGGING

### Log Locations

```
logs/
├── system_20260107.log    # Daily system log
└── system_20260108.log
```

### Log Format

```
2026-01-07 18:35:22,456 - SYSTEM_ENTRY_POINT - INFO - → GET /api/v1/health | Client: 127.0.0.1
2026-01-07 18:35:22,501 - SYSTEM_ENTRY_POINT - INFO - ← GET /api/v1/health | Status: 200 | Duration: 0.045s
```

### Log Levels

- **DEBUG** - Detailed diagnostic information
- **INFO** - General operational messages
- **WARNING** - Warning messages for potential issues
- **ERROR** - Error messages with stack traces

### Monitoring Best Practices

1. **Health Check Monitoring**
   ```bash
   # Check every 30 seconds
   watch -n 30 'curl -s http://localhost:3000/health | jq .'
   ```

2. **Log Monitoring**
   ```bash
   # Real-time log tail
   tail -f logs/system_*.log
   ```

3. **Performance Monitoring**
   ```python
   # Alert if response time > 1000ms
   if service_health.response_time_ms > 1000:
       send_alert("Service degraded: High latency")
   ```

---

## 🔧 TROUBLESHOOTING

### Issue: "Service unavailable"

**Symptoms:**
```json
{
  "system_status": "critical",
  "services": {
    "backend-api": {"status": "unavailable"}
  }
}
```

**Solutions:**
```bash
# 1. Check if backend is running
curl http://localhost:5000/health

# 2. Restart backend
cd backend && npm start

# 3. Check firewall
netstat -an | grep 5000

# 4. Verify in config
echo $BACKEND_URL
```

---

### Issue: "Frontend not found (404)"

**Symptoms:**
```
GET /index.html → 404 Not Found
```

**Solutions:**
```bash
# 1. Verify frontend directory exists
ls -la frontend/

# 2. Check FRONTEND_BUILD_DIR setting
echo $FRONTEND_BUILD_DIR

# 3. Copy frontend files if missing
cp -r ../frontend .

# 4. Check permissions
chmod -R 755 frontend/
```

---

### Issue: "Connection timeout to AI Service"

**Symptoms:**
```
ai-service: unavailable | response_time_ms: 30000
```

**Solutions:**
```bash
# 1. Check if AI service is running
ps aux | grep uvicorn

# 2. Restart AI service
cd ai-service && python main.py

# 3. Check port availability
lsof -i :8000

# 4. Verify configuration
echo "AI_SERVICE_URL=$AI_SERVICE_URL"
```

---

### Issue: "CORS error in frontend"

**Symptoms:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solutions:**
```bash
# 1. Update CORS_ORIGINS in .env
CORS_ORIGINS=http://localhost:3000,http://localhost:5000,https://yourdomain.com

# 2. Restart system
python SYSTEM_ENTRY_POINT.py

# 3. Verify CORS headers
curl -i http://localhost:3000/health
```

---

## 📈 PRODUCTION DEPLOYMENT

### Pre-Deployment Checklist

- [ ] Set `ENVIRONMENT=production`
- [ ] Update database credentials
- [ ] Configure proper CORS origins
- [ ] Set strong JWT secrets in backend
- [ ] Enable SSL/HTTPS
- [ ] Configure log rotation
- [ ] Set up monitoring alerts
- [ ] Test health endpoints
- [ ] Verify all service URLs
- [ ] Load test the system

### Docker Compose for Production

```yaml
version: '3.8'

services:
  system:
    build: .
    ports:
      - "3000:3000"
    environment:
      ENVIRONMENT: production
      BACKEND_URL: http://backend:5000
      AI_SERVICE_URL: http://ai-service:8000
    depends_on:
      - backend
      - ai-service
    restart: always

  backend:
    image: node:18
    working_dir: /app
    volumes:
      - ./backend:/app
    environment:
      NODE_ENV: production
    ports:
      - "5000:5000"
    restart: always

  ai-service:
    image: python:3.11
    working_dir: /app
    volumes:
      - ./ai-service:/app
    environment:
      PYTHONUNBUFFERED: 1
    ports:
      - "8000:8000"
    restart: always

  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: smart_municipal
      POSTGRES_USER: municipal
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

volumes:
  postgres_data:
```

---

## 📊 Performance Metrics

**Typical Response Times (ms)**

| Endpoint | Development | Production |
|----------|-------------|-----------|
| `/health` | 45-100 | 10-30 |
| `/api/v1/status` | 10-20 | 5-10 |
| Backend proxy | 100-300 | 50-150 |
| AI service | 500-2000 | 200-1000 |

---

## 🔐 Security Considerations

1. **Never commit `.env` file** — Use environment variables
2. **Enable HTTPS in production** — Use reverse proxy (nginx)
3. **Rate limiting** — Implemented in backend service
4. **CORS validation** — Configure allowed origins properly
5. **Logging sensitive data** — Use appropriate log levels
6. **Health endpoint protection** — Consider IP whitelisting

---

## 📚 RELATED DOCUMENTATION

- [Backend API Documentation](docs/API_DOCUMENTATION.md)
- [AI Service Guide](ai-service/README.md)
- [Frontend Setup](frontend/README.md)
- [Database Setup](docs/DATABASE_SETUP.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)

---

**Last Updated:** January 7, 2026  
**Status:** Production-Ready ✅  
**Maintained By:** Senior Full-Stack Team
