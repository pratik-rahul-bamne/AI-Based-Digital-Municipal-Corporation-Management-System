# 🏛️ SYSTEM ENTRY POINT - README

**Component:** System Orchestration Controller  
**Language:** Python (FastAPI)  
**Status:** ✅ Production-Ready  
**Version:** 1.0.0  

---

## 📖 DOCUMENTATION INDEX

| Document | Purpose |
|----------|---------|
| **[QUICK_START_ENTRY_POINT.md](../QUICK_START_ENTRY_POINT.md)** | 5-minute setup guide |
| **[SYSTEM_ENTRY_POINT_GUIDE.md](SYSTEM_ENTRY_POINT_GUIDE.md)** | Complete technical documentation |
| **[SYSTEM_ENTRY_POINT.py](../SYSTEM_ENTRY_POINT.py)** | Main application file |
| **[.env.template](../.env.template)** | Environment configuration template |

---

## 🎯 WHAT IS THE SYSTEM ENTRY POINT?

The **SYSTEM_ENTRY_POINT.py** is the **single orchestration controller** for the entire Municipal Service Management System. It:

✅ Serves the frontend (HTML/CSS/JS)  
✅ Proxies requests to backend APIs  
✅ Coordinates AI service integration  
✅ Monitors system health  
✅ Provides API documentation  
✅ Handles centralized logging  
✅ Manages graceful startup/shutdown  

**Think of it as the "main conductor" of your entire system.**

---

## 🚀 QUICK START (5 Minutes)

### 1. Install Dependencies
```bash
pip install -r SYSTEM_ENTRY_POINT_requirements.txt
```

### 2. Configure Environment
```bash
cp .env.template .env
# Edit .env with your settings
```

### 3. Ensure Services Are Running

**Terminal 1:**
```bash
cd backend && npm start
```

**Terminal 2:**
```bash
cd ai-service && python main.py
```

### 4. Start the Orchestrator

**Terminal 3:**
```bash
python SYSTEM_ENTRY_POINT.py
```

### 5. Access the System
```
Browser: http://localhost:3000
API Docs: http://localhost:3000/docs
Health: http://localhost:3000/health
```

---

## 📊 SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                  CLIENT APPLICATIONS                        │
│            (Browser, Mobile, Desktop, etc.)                 │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP/HTTPS
                           ▼
┌─────────────────────────────────────────────────────────────┐
│        SYSTEM_ENTRY_POINT.py (Port 3000)                    │
│            ├─ Frontend Handler (SPA Routing)                │
│            ├─ Service Connector (HTTP Proxy)                │
│            ├─ Health Check System                           │
│            └─ Unified Logging & Monitoring                  │
└──────┬────────────────────────────────────────┬─────────────┘
       │                                        │
       ▼                                        ▼
┌──────────────────────┐            ┌──────────────────────┐
│  BACKEND API         │            │  AI SERVICE          │
│  Node.js/Express     │            │  Python/FastAPI      │
│  (Port 5000)         │            │  (Port 8000)         │
│                      │            │                      │
│ • REST APIs          │            │ • ML Models          │
│ • Authentication     │            │ • NLP Processing     │
│ • Business Logic     │            │ • Analytics          │
└──────┬───────────────┘            └──────┬───────────────┘
       │                                   │
       └───────────────────┬───────────────┘
                           │
                           ▼
                  ┌────────────────────┐
                  │    PostgreSQL      │
                  │    (Database)      │
                  └────────────────────┘
```

---

## 🔧 KEY COMPONENTS

### 1. **SystemConfig**
Centralized configuration management with environment variable support.
```python
config = SystemConfig()
print(config.BACKEND_URL)      # http://localhost:5000
print(config.AI_SERVICE_URL)   # http://localhost:8000
```

### 2. **ServiceConnector**
Manages HTTP connections and health checks for external services.
```python
connector = ServiceConnector(config, logger)
await connector.initialize()
health = await connector.check_service_health('backend-api', 'http://localhost:5000')
```

### 3. **FrontendHandler**
Intelligent serving of SPA static files with proper routing.
```python
handler = FrontendHandler(config, logger)
file_response = await handler.serve_file('index.html')
```

### 4. **SystemOrchestrator**
Coordinates system startup, health monitoring, and shutdown.
```python
orchestrator = SystemOrchestrator(app, config, logger)
await orchestrator.startup()    # Execute 5-step init sequence
health = await orchestrator.get_system_health()
```

---

## 📡 API ENDPOINTS

### System Endpoints

#### GET /
Root endpoint with navigation.
```bash
curl http://localhost:3000/
```

#### GET /health
System health check (brief).
```bash
curl http://localhost:3000/health
```

#### GET /api/v1/health
Detailed system health with service metrics.
```bash
curl http://localhost:3000/api/v1/health | jq .
```

**Response:**
```json
{
  "system_status": "healthy",
  "environment": "development",
  "version": "1.0.0",
  "uptime_seconds": 3845.123,
  "services": {
    "backend-api": {
      "status": "healthy",
      "response_time_ms": 45.23
    },
    "ai-service": {
      "status": "healthy",
      "response_time_ms": 120.45
    }
  }
}
```

#### GET /api/v1/status
System status information.
```bash
curl http://localhost:3000/api/v1/status | jq .
```

#### GET /docs
Interactive API documentation (Swagger UI).
```
http://localhost:3000/docs
```

#### GET /redoc
Alternative API documentation (ReDoc).
```
http://localhost:3000/redoc
```

### Frontend Routes

All files in the `frontend/` directory are served automatically:
```
GET /index.html      → frontend/index.html
GET /pages/about     → frontend/pages/about.html
GET /assets/style.css → frontend/assets/css/style.css
GET /anything        → frontend/index.html (SPA fallback)
```

---

## ⚙️ CONFIGURATION

### Environment Variables

**System Configuration**
```bash
ENVIRONMENT=development          # development | staging | production
SYSTEM_HOST=0.0.0.0             # Server bind address
SYSTEM_PORT=3000                # Server port
SYSTEM_RELOAD=true              # Hot reload on code changes
```

**Backend Service**
```bash
BACKEND_HOST=localhost          # Backend server host
BACKEND_PORT=5000               # Backend server port
BACKEND_TIMEOUT=30              # Request timeout (seconds)
```

**AI Service**
```bash
AI_SERVICE_HOST=localhost       # AI service host
AI_SERVICE_PORT=8000            # AI service port
AI_SERVICE_TIMEOUT=30           # Request timeout (seconds)
```

**Frontend**
```bash
FRONTEND_BUILD_DIR=frontend     # Frontend directory
FRONTEND_FALLBACK=frontend/index.html  # SPA fallback
```

**CORS**
```bash
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
CORS_ALLOW_CREDENTIALS=true
CORS_ALLOW_METHODS=*
CORS_ALLOW_HEADERS=*
```

**Logging**
```bash
LOG_LEVEL=INFO                  # DEBUG | INFO | WARNING | ERROR
LOG_DIR=logs                    # Log directory
```

### Creating .env File

```bash
# Copy template
cp .env.template .env

# Edit for your environment
nano .env

# Verify
python SYSTEM_ENTRY_POINT.py
```

---

## 📊 HEALTH CHECK EXPLAINED

The health check returns a comprehensive system status:

```json
{
  "system_status": "healthy",        // Overall status
  "environment": "development",      // Current environment
  "version": "1.0.0",               // System version
  "timestamp": "2026-01-07T...",    // Check timestamp
  "uptime_seconds": 3845.123,        // Seconds running
  "services": {
    "backend-api": {
      "name": "backend-api",
      "status": "healthy",           // healthy | degraded | unavailable
      "response_time_ms": 45.23,     // Response time in milliseconds
      "url": "http://localhost:5000",
      "timestamp": "2026-01-07T..."
    },
    "ai-service": {
      "name": "ai-service",
      "status": "healthy",
      "response_time_ms": 120.45,
      "url": "http://localhost:8000",
      "timestamp": "2026-01-07T..."
    }
  },
  "message": "System is healthy | All services operational"
}
```

### Status Interpretation

| Status | Meaning | Action |
|--------|---------|--------|
| **healthy** | All services responding normally | ✅ No action needed |
| **degraded** | Services responding slowly | ⚠️ Monitor closely |
| **unavailable** | Service not responding | 🔴 Investigate immediately |
| **critical** | Any service unavailable | 🔴 Emergency response |

---

## 📝 LOGGING

### Log Output

Logs are written to `logs/system_YYYYMMDD.log`:

```
2026-01-07 18:35:22,456 - SYSTEM_ENTRY_POINT - INFO - 🚀 SYSTEM STARTUP INITIATED
2026-01-07 18:35:22,500 - SYSTEM_ENTRY_POINT - INFO - 📋 [1/5] Validating configuration...
2026-01-07 18:35:22,501 - SYSTEM_ENTRY_POINT - INFO - ✅ Configuration validated
2026-01-07 18:35:22,600 - SYSTEM_ENTRY_POINT - INFO - → GET /api/v1/health | Client: 127.0.0.1
2026-01-07 18:35:22,645 - SYSTEM_ENTRY_POINT - INFO - ← GET /api/v1/health | Status: 200 | Duration: 0.045s
```

### Log Levels

- **DEBUG** — Detailed diagnostic information
- **INFO** — General operational messages
- **WARNING** — Warning messages
- **ERROR** — Error messages with tracebacks
- **CRITICAL** — Critical system failures

### Configure Logging

```bash
# Verbose logging
LOG_LEVEL=DEBUG python SYSTEM_ENTRY_POINT.py

# Minimal logging
LOG_LEVEL=WARNING python SYSTEM_ENTRY_POINT.py

# Custom log directory
LOG_DIR=/var/log/municipal python SYSTEM_ENTRY_POINT.py
```

---

## 🧪 TESTING THE SYSTEM

### Test 1: Basic Health Check
```bash
curl http://localhost:3000/health
```

### Test 2: Detailed Health
```bash
curl http://localhost:3000/api/v1/health | jq .
```

### Test 3: System Status
```bash
curl http://localhost:3000/api/v1/status | jq .
```

### Test 4: View Logs
```bash
tail -f logs/system_*.log
```

### Test 5: Load Testing
```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:3000/health

# Using wrk
wrk -t12 -c400 -d30s http://localhost:3000/health
```

---

## 🚀 DEPLOYMENT

### Development

```bash
python SYSTEM_ENTRY_POINT.py
```

### Production with Uvicorn

```bash
uvicorn SYSTEM_ENTRY_POINT:app \
  --host 0.0.0.0 \
  --port 3000 \
  --workers 4 \
  --log-level info
```

### Production with Gunicorn

```bash
gunicorn SYSTEM_ENTRY_POINT:app \
  --bind 0.0.0.0:3000 \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --access-logfile - \
  --error-logfile -
```

### Docker Deployment

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY SYSTEM_ENTRY_POINT_requirements.txt .
RUN pip install -r SYSTEM_ENTRY_POINT_requirements.txt

COPY . .

EXPOSE 3000
CMD ["uvicorn", "SYSTEM_ENTRY_POINT:app", "--host", "0.0.0.0", "--port", "3000"]
```

```bash
docker build -t municipal-system .
docker run -p 3000:3000 municipal-system
```

---

## 🔐 SECURITY CHECKLIST

- [ ] Use strong passwords in DATABASE_URL
- [ ] Never commit .env to git
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS_ORIGINS
- [ ] Use environment-specific .env files
- [ ] Implement rate limiting at reverse proxy
- [ ] Enable logging for audit trails
- [ ] Regularly rotate JWT secrets
- [ ] Use security headers (nginx/CloudFlare)
- [ ] Monitor logs for suspicious activity

---

## 📈 PERFORMANCE OPTIMIZATION

### Tips for Better Performance

1. **Enable Caching**
   ```python
   # Add cache headers to static files
   Cache-Control: public, max-age=3600
   ```

2. **Use Reverse Proxy** (nginx)
   ```nginx
   location /health {
       access_log off;  # Don't log health checks
   }
   ```

3. **Database Connection Pool**
   ```bash
   DATABASE_POOL_SIZE=20
   ```

4. **Enable Compression**
   ```python
   # FastAPI enables gzip by default
   ```

5. **Monitor Response Times**
   ```bash
   tail -f logs/system_*.log | grep "Duration:"
   ```

---

## 🐛 TROUBLESHOOTING

### Backend Connection Refused
```bash
# Check if backend is running
curl http://localhost:5000/health

# Start backend
cd backend && npm start
```

### AI Service Timeout
```bash
# Check if AI service is running
curl http://localhost:8000/health

# Start AI service
cd ai-service && python main.py

# Increase timeout if needed
AI_SERVICE_TIMEOUT=60 python SYSTEM_ENTRY_POINT.py
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process or use different port
SYSTEM_PORT=3001 python SYSTEM_ENTRY_POINT.py
```

### CORS Errors
```bash
# Update CORS_ORIGINS in .env
CORS_ORIGINS=http://localhost:3000,http://localhost:5000

# Or allow all (development only)
CORS_ORIGINS=*
```

### Frontend Not Found
```bash
# Verify frontend directory exists
ls -la frontend/

# Set correct path
FRONTEND_BUILD_DIR=./frontend python SYSTEM_ENTRY_POINT.py
```

---

## 📚 RELATED DOCUMENTATION

- [Backend API Documentation](API_DOCUMENTATION.md)
- [AI Service Guide](../ai-service/README.md)
- [Database Setup](DATABASE_SETUP.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Troubleshooting Guide](TROUBLESHOOTING.md)

---

## 🤝 CONTRIBUTING

To improve the system entry point:

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Add tests
5. Submit pull request

---

## 📄 LICENSE

MIT License - See LICENSE file for details

---

## 📞 SUPPORT

For issues or questions:

1. Check [SYSTEM_ENTRY_POINT_GUIDE.md](SYSTEM_ENTRY_POINT_GUIDE.md)
2. Review logs in `logs/` directory
3. Run health checks: `curl http://localhost:3000/health`
4. Check service status: `curl http://localhost:3000/api/v1/status`

---

**Version:** 1.0.0  
**Last Updated:** January 7, 2026  
**Status:** ✅ Production-Ready
