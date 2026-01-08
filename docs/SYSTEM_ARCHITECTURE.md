# 🏗️ SYSTEM ARCHITECTURE & ENTRY POINT DESIGN

---

## 📊 HIGH-LEVEL SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                         │
│                    (Web Browser, Mobile App, etc.)                          │
└────────────────────────────────────┬────────────────────────────────────────┘
                                      │ HTTP/HTTPS (Port 3000)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              SYSTEM ENTRY POINT (ORCHESTRATION LAYER)                       │
│                    SYSTEM_ENTRY_POINT.py (FastAPI)                         │
│                                                                              │
│  ┌───────────────────┐  ┌──────────────────┐  ┌───────────────────┐       │
│  │  Frontend Handler │  │ Service Connector│  │  Health Monitor   │       │
│  ├───────────────────┤  ├──────────────────┤  ├───────────────────┤       │
│  │ • SPA Routing     │  │ • HTTP Proxy     │  │ • Service Health  │       │
│  │ • Static Files    │  │ • Connection     │  │ • Metrics         │       │
│  │ • Cache Control   │  │   Pooling        │  │ • Uptime          │       │
│  │ • MIME Types      │  │ • Error Handling │  │ • Status Report   │       │
│  └───────────────────┘  └──────────────────┘  └───────────────────┘       │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │         CENTRALIZED LOGGING & REQUEST TRACKING                  │      │
│  │  • Request/Response logging  • Performance metrics              │      │
│  │  • Error tracking            • Audit trails                    │      │
│  └──────────────────────────────────────────────────────────────────┘      │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │            MIDDLEWARE PIPELINE                                  │      │
│  │  CORS → Logging → Error Handling → Authentication               │      │
│  └──────────────────────────────────────────────────────────────────┘      │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │              API DOCUMENTATION                                  │      │
│  │  • Swagger UI (/docs)    • ReDoc (/redoc)                       │      │
│  │  • OpenAPI Schema        • Auto-generated from code             │      │
│  └──────────────────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│  FRONTEND LAYER  │    │  BACKEND LAYER   │    │  AI SERVICE      │
│                  │    │                  │    │  LAYER           │
│  HTML/CSS/JS SPA │    │ Node.js/Express  │    │ Python/FastAPI   │
│  (Port 80)       │    │ REST API         │    │ (Port 8000)      │
│                  │    │ (Port 5000)      │    │                  │
│ ┌──────────────┐ │    │ ┌──────────────┐ │    │ ┌──────────────┐ │
│ │ • Dashboard  │ │    │ │ • Auth APIs  │ │    │ │ • Predictions│ │
│ │ • Complaints │ │    │ │ • CRUD Ops   │ │    │ │ • Analytics  │ │
│ │ • Services   │ │    │ │ • Payments   │ │    │ │ • Sentiment  │ │
│ │ • Notices    │ │    │ │ • Reporting  │ │    │ │ • Translation│ │
│ └──────────────┘ │    │ └──────────────┘ │    │ └──────────────┘ │
└──────────────────┘    └────────┬─────────┘    └──────────────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │  DATABASE LAYER  │
                        │  PostgreSQL 15   │
                        │                  │
                        │ ┌──────────────┐ │
                        │ │ • Users      │ │
                        │ │ • Complaints │ │
                        │ │ • Notices    │ │
                        │ │ • Analytics  │ │
                        │ └──────────────┘ │
                        └──────────────────┘
```

---

## 🔄 REQUEST FLOW DIAGRAM

```
┌──────────────┐
│   Browser    │ Sends HTTP GET /health
└──────┬───────┘
       │
       ▼
┌────────────────────────────────────────────────┐
│  SYSTEM_ENTRY_POINT (Orchestrator)             │
│                                                │
│  1. Receives request: GET /health              │
│  2. Logs request: "→ GET /health | Client: ..." │
│  3. Routes to: health_check() handler          │
│  4. Handler calls: orchestrator.get_system_health()
└────────┬───────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────┐
│  ServiceConnector.check_all_services()         │
│                                                │
│  Parallel async operations:                    │
│  ├─ check_service_health('backend-api')       │
│  │   └─ GET http://localhost:5000/health      │
│  │       Response: 200 OK (45ms)              │
│  │                                            │
│  └─ check_service_health('ai-service')        │
│      └─ GET http://localhost:8000/health      │
│          Response: 200 OK (120ms)             │
└────────┬───────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────┐
│  SystemOrchestrator.get_system_health()        │
│                                                │
│  Analyze results:                              │
│  • All services healthy? → system_status = "healthy"
│  • Any degraded?        → system_status = "degraded"
│  • Any unavailable?     → system_status = "critical"
│                                                │
│  Build response:                               │
│  {                                             │
│    "system_status": "healthy",                 │
│    "services": {...},                          │
│    "uptime_seconds": 3845.123                  │
│  }                                             │
└────────┬───────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Response sent to browser                    │
│  JSON: {"system_status": "healthy", ...}     │
│                                               │
│  Logs response: "← GET /health | Status: 200"│
└──────────────────────────────────────────────┘
```

---

## 🔌 SERVICE CONNECTOR ARCHITECTURE

```
ServiceConnector (HTTP Client Manager)
│
├─ HTTP Client Pool
│  └─ httpx.AsyncClient (connection pooling, timeout management)
│
├─ Service Health Checks
│  │
│  ├─ check_service_health(service_name, url, timeout)
│  │  ├─ Time the request
│  │  ├─ GET {url}/health
│  │  ├─ Check response status
│  │  └─ Return ServiceHealth object
│  │
│  └─ check_all_services()
│     ├─ Create parallel health check tasks
│     ├─ Await all concurrently
│     └─ Return Dict[service_name, ServiceHealth]
│
└─ Service Proxying
   └─ proxy_request(service_url, path, method, **kwargs)
      ├─ Forward request to external service
      ├─ Handle timeouts and errors
      └─ Return response to client
```

---

## 📡 MIDDLEWARE PIPELINE

```
HTTP Request
    │
    ▼
┌─────────────────────────────┐
│  CORS Middleware            │
│  (Check allowed origins)    │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Logging Middleware         │
│  (Log request details)      │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Request Processing         │
│  (Route to handler)         │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Handler Execution          │
│  (Business logic)           │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Response Generation        │
│  (Build response)           │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Logging Middleware         │
│  (Log response & duration)  │
└──────┬──────────────────────┘
       │
       ▼
HTTP Response
```

---

## 🚀 STARTUP SEQUENCE

```
                     python SYSTEM_ENTRY_POINT.py
                              │
                              ▼
                    ┌──────────────────────┐
                    │ Load Configuration   │
                    │ (.env variables)     │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Setup Logging        │
                    │ (Initialize logger)  │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Create FastAPI App   │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Configure Middleware │
                    │ (CORS, Logging, etc.)
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Register API Routes  │
                    │ (health, status, etc)
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Mount Static Files   │
                    │ (/static, etc)       │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Startup Hook Called  │
                    │ (Lifespan context)   │
                    └──────┬───────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌─────────────┐  ┌─────────────┐  ┌──────────────┐
    │ Validate    │  │ Initialize  │  │ Initialize  │
    │ Config      │  │ Service     │  │ Frontend    │
    │             │  │ Connector   │  │ Handler     │
    └──────┬──────┘  └──────┬──────┘  └──────┬───────┘
           │                │                │
           └────────────────┼────────────────┘
                            │
                            ▼
                    ┌──────────────────────┐
                    │ Health Check All     │
                    │ Services             │
                    │ ├─ Backend API       │
                    │ └─ AI Service        │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Log System Ready     │
                    │ Message with URLs    │
                    └──────┬───────────────┘
                           │
                           ▼
                    ┌──────────────────────┐
                    │ Start Uvicorn Server │
                    │ Listen on Port 3000  │
                    └──────┬───────────────┘
                           │
                           ▼
                 ✅ SYSTEM READY FOR REQUESTS
```

---

## 🔌 CONFIGURATION HIERARCHY

```
Default Values (in code)
    │
    ▼
Environment Variables (from .env or system env)
    │
    ▼
Runtime Overrides (command-line args)
    │
    ▼
Final Configuration (used by system)

Example:
┌─────────────────────────────────────────┐
│ Code Default: SYSTEM_PORT = 3000        │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ .env File: SYSTEM_PORT=3001             │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ Final Value: 3001                       │
└─────────────────────────────────────────┘
```

---

## 📊 CLASS HIERARCHY

```
SystemConfig
├─ Properties: environment, host, port, urls, timeout values
└─ Methods: __init__(), validate()

ServiceConnector
├─ Attributes: http_client, services_status, config, logger
├─ Methods:
│  ├─ initialize()
│  ├─ shutdown()
│  ├─ check_service_health()
│  ├─ check_all_services()
│  └─ proxy_request()
└─ Returns: ServiceHealth objects

FrontendHandler
├─ Attributes: frontend_path, config, logger
└─ Methods:
   └─ serve_file() → FileResponse

SystemOrchestrator
├─ Attributes: app, config, logger, service_connector, frontend_handler, startup_time
├─ Methods:
│  ├─ startup() → Async initialization sequence
│  ├─ shutdown() → Graceful cleanup
│  └─ get_system_health() → SystemHealthResponse
└─ Uses: ServiceConnector, FrontendHandler

FastAPI Application
├─ Routes:
│  ├─ GET / → Root navigation
│  ├─ GET /health → Quick health check
│  ├─ GET /api/v1/health → Detailed health
│  ├─ GET /api/v1/status → System status
│  ├─ GET /docs → Swagger UI
│  ├─ GET /redoc → ReDoc documentation
│  └─ GET /{file_path} → Frontend SPA routing
├─ Middleware:
│  ├─ CORSMiddleware
│  ├─ RequestLoggingMiddleware
│  └─ LoggingMiddleware
└─ Mount: /static → Static assets directory
```

---

## 🔐 ERROR HANDLING FLOW

```
Request arrives
    │
    ▼
Middleware validates
    │
    ├─ CORS valid? ──NO──→ Return 403 Forbidden
    │
    └─ YES
       │
       ▼
    Route handler executes
       │
       ├─ Service available? ──NO──→ Log error
       │                            │
       │                            ▼
       │                    Return 503 Service Unavailable
       │
       └─ YES
          │
          ▼
       Execute business logic
          │
          ├─ Error occurs? ──YES──→ Log error
          │                        │
          │                        ▼
          │              Return error response
          │
          └─ NO
             │
             ▼
          Generate response
             │
             ▼
          Logging middleware logs
             │
             ▼
          Return to client
```

---

## 📈 PERFORMANCE OPTIMIZATION LAYERS

```
Layer 1: Connection Pooling
├─ HTTP client with connection pool
├─ Reuse TCP connections
└─ Reduces connection overhead

Layer 2: Async Operations
├─ Parallel health checks
├─ Non-blocking I/O
└─ Better throughput

Layer 3: Caching
├─ Static file cache headers
├─ Conditional requests
└─ Reduced bandwidth

Layer 4: Logging Control
├─ Configurable log level
├─ Don't log health checks (too noisy)
└─ Structured logging format

Layer 5: Response Compression
├─ Gzip compression enabled
├─ Smaller response sizes
└─ Faster transmission
```

---

## 🎯 DEPLOYMENT TARGETS

```
Development
├─ python SYSTEM_ENTRY_POINT.py
├─ Auto-reload enabled
└─ Debug logging

Staging
├─ uvicorn SYSTEM_ENTRY_POINT:app
├─ --workers 2
├─ --log-level info
└─ SSL enabled

Production
├─ gunicorn SYSTEM_ENTRY_POINT:app
├─ --workers 4-8 (CPU cores)
├─ --worker-class uvicorn
├─ Behind nginx reverse proxy
└─ SSL/TLS enabled
```

---

## 📚 INTEGRATION WITH EXISTING SERVICES

```
System Entry Point ←→ Backend (Port 5000)
    │                   ├─ /api/auth
    │                   ├─ /api/complaints
    │                   ├─ /api/certificates
    │                   ├─ /api/notices
    │                   └─ /api/feedback
    │
    ├─ Proxies requests
    ├─ Handles timeouts
    ├─ Logs all traffic
    └─ Returns responses

System Entry Point ←→ AI Service (Port 8000)
    │                   ├─ /api/prediction
    │                   ├─ /api/sentiment
    │                   ├─ /api/analytics
    │                   ├─ /api/chatbot
    │                   └─ /api/translation
    │
    ├─ Proxies requests
    ├─ Handles timeouts
    ├─ Logs all traffic
    └─ Returns responses
```

---

**This architecture ensures:**
- ✅ Single entry point for all services
- ✅ Unified health monitoring
- ✅ Centralized logging
- ✅ Easy to scale and maintain
- ✅ Production-grade reliability
- ✅ Professional error handling
