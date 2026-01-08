# Smart Municipal Corporation Platform

**Production-Ready AI-Powered Municipal Service Management System**

![Status](https://img.shields.io/badge/status-production-ready-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-proprietary-red)

---

## 🎯 What It Does

An intelligent municipal service platform that:
- 📋 **Manages citizen complaints** with AI-driven triage
- 🤖 **Predicts service issues** (water shortage, garbage accumulation) using ML models
- 📊 **Provides real-time analytics** and decision-support dashboards
- 🔐 **Ensures secure, transparent operations** with full explainability logging
- ⚡ **Automates workflows** with transparent, overridable decision logic
- 💬 **Engages citizens** via AI chatbot and feedback collection

### Key Features
✅ **AI-Powered Priority Routing** — Auto-assign complaint priority based on ward risk  
✅ **Explainable Automation** — Every AI decision is logged with inputs and reasoning  
✅ **Predictive Analytics** — Forecast water shortage and garbage issues per ward  
✅ **Real-Time Dashboard** — Monitor complaints, trends, and system health  
✅ **Secure Authentication** — JWT tokens, rate limiting, OWASP hardened  
✅ **Comprehensive Validation** — Input checks on all endpoints  
✅ **Enterprise Logging** — Prediction logs, error logs, audit trail  
✅ **Docker-Ready** — One-command deployment with Docker Compose  

---

## 🚀 Quick Start

### Docker Compose (Recommended)
```bash
# Clone repository
git clone <repo-url>
cd smart-municipal-corporation

# Set up environment
cp smart-municipal-backend/.env.template .env
# Edit .env with your secrets: DB_PASSWORD, JWT_ACCESS_SECRET, SMTP credentials

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec backend npm run migrate

# Verify running
curl http://localhost:5000/api/health
curl http://localhost:8000/api/health
```

**Services will be available at:**
- **Frontend:** http://localhost (or http://localhost:3000 for static files)
- **Backend API:** http://localhost:5000
- **AI Service:** http://localhost:8000 (docs: /api/docs)
- **Database:** localhost:5432

### Local Development
See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#option-2-local-development-setup) for detailed setup instructions.

---

## 📚 Architecture

```
Frontend (HTML/CSS/JS)
    ↓ REST API
Node.js Backend (Express, JWT, Validation)
    ├→ PostgreSQL (Complaints, Users, Logs)
    └→ Python AI Service (Predictions, Analytics, NLP)
```

**Components:**
- **Frontend:** Static HTML with Chart.js visualization
- **Backend:** Node.js + Express with input validation, rate limiting, error handling
- **AI Service:** Python FastAPI with scikit-learn ML models and NLP
- **Database:** PostgreSQL (production) or SQLite (dev)
- **Logging:** File-based, prediction explainability logs included

Full architecture diagram: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#system-architecture)

---

## 🔌 API Overview

### Authentication
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","mobile":"1234567890","password":"SecurePass123"}'

# Login (returns token)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123"}'

# Use token in headers
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <token>"
```

### Create Complaint (Auto-Enriched with AI Prediction)
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "category":"Water Supply",
    "title":"No water in Ward 5",
    "description":"Water supply discontinued for 3 days",
    "ward":"Ward-5",
    "location":"Downtown"
  }'

# Response includes prediction:
{
  "success": true,
  "data": {
    "complaint": {
      "id": 1,
      "category": "Water Supply",
      "priority": "high",  # Auto-assigned by AI
      "prediction": {
        "overall_risk": "high",
        "overall_risk_score": 65.5,
        "water_shortage": {"risk_level":"medium","risk_score":40},
        "garbage_issue": {"likelihood":"high","likelihood_score":70}
      }
    }
  }
}
```

### Get Predictions
```bash
# Ward-specific prediction
curl -X POST http://localhost:8000/api/prediction/ward \
  -H "Content-Type: application/json" \
  -d '{"ward_id":"Ward-5","month":1}'

# All wards
curl http://localhost:8000/api/prediction/all-wards?month=1

# Alerts (high-risk wards)
curl http://localhost:8000/api/prediction/alerts?threshold=50
```

**Full API docs:** [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | Swagger UI: `http://localhost:8000/api/docs`

---

## 🤖 AI & Automation

### How AI Enriches Complaints

1. **On Creation:** Backend calls Python AI service asynchronously (non-blocking)
2. **Prediction:** Service predicts water shortage + garbage issue likelihood for the ward
3. **Mapping:** Overall risk score → Priority (critical→urgent, high→high, medium→medium, low→low)
4. **Storage:** Prediction JSON stored with complaint
5. **Logging:** Human-readable explainability log entry written

### Sample Log Entry
```
2026-01-07T05:12:34.123Z - Complaint ID: 178 | Ward: W12 | OverallRisk: high | OverallScore: 62.5 | SuggestedPriority: high | Reasoning: Mapped overall risk to priority using deterministic rule.
```

### Why This Design?
- ✅ **Non-blocking:** AI failures don't block complaint creation
- ✅ **Explainable:** Every decision is logged with inputs
- ✅ **Auditable:** Admins can see why a priority was suggested
- ✅ **Overrideable:** Admins can change priority anytime
- ✅ **Graceful:** Falls back to statistical heuristics if ML model unavailable

---

## 🛡️ Security Features

✅ **Authentication:** JWT access tokens (15m expiry) + refresh tokens (7d)  
✅ **Rate Limiting:** Login (5/15min), Register (3/hour), Complaints (10/hour per user)  
✅ **Input Validation:** All endpoints validate type, length, format  
✅ **Error Handling:** User-friendly messages, no stack traces in production  
✅ **Password Security:** bcrypt hashing with salt rounds  
✅ **CORS:** Whitelist frontend URL only  
✅ **SQL Injection:** Protected by Sequelize ORM parameterized queries  
✅ **HTTPS:** Configured via Nginx reverse proxy (optional)  

**Deployment Security Checklist:** [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#security-checklist)

---

## 📊 Monitoring & Logging

### Log Files
- **Backend:** `smart-municipal-backend/logs/app_YYYYMMDD.log`
- **Predictions:** `smart-municipal-backend/logs/predictions.log` (explainability)
- **AI Service:** `smart-municipal-ai/logs/` (inference, model training)

### Health Checks
```bash
curl http://localhost:5000/api/health  # Backend
curl http://localhost:8000/api/health  # AI Service
curl http://localhost:5432/           # Database (via psql)
```

### Docker Logs
```bash
docker-compose logs -f backend       # Real-time backend logs
docker-compose logs -f ai-service    # Real-time AI logs
docker-compose logs db               # Database logs
```

---

## 📈 Database Migrations

Migrations run automatically on startup. To run manually:
```bash
npm run migrate
```

**Migrations included:**
- `001_add_prediction_field.js` — Adds prediction JSON field to complaints table

**Create new migration:**
```bash
npm run create-migration add_column_name
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test tests/prediction_utils.test.js

# Watch mode (re-run on file changes)
npm test -- --watch

# Coverage report
npm run test:coverage
```

**Test Coverage:**
- ✅ Input validators (unit tests)
- ✅ Authentication flow (integration tests)
- ✅ Complaint CRUD (integration tests)
- ✅ Error handling (integration tests)
- ✅ Rate limiting (integration tests)
- ✅ AI prediction fallback (mocked)

---

## 🔧 Configuration

### Environment Variables
Create a `.env` file from `.env.template`:

```bash
cp smart-municipal-backend/.env.template .env
```

**Critical variables** (must change before production):
```
NODE_ENV=production
JWT_ACCESS_SECRET=<random-32-char-string>
JWT_REFRESH_SECRET=<random-32-char-string>
DB_PASSWORD=<strong-password>
SMTP_PASSWORD=<email-app-password>
```

**Generate secure secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Full config reference:** [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#configuration)

---

## 🚢 Deployment

### Docker Compose (Recommended)
```bash
docker-compose up -d
docker-compose logs -f
```

### Kubernetes
```bash
# Generate kube manifests from docker-compose (optional)
kompose convert -f docker-compose.yml
```

### Cloud Platforms
- **AWS:** ECS Fargate + RDS PostgreSQL + ALB
- **GCP:** Cloud Run + Cloud SQL + Cloud Load Balancer
- **Azure:** App Service + Azure Database for PostgreSQL + Application Gateway

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#option-3-cloud-deployment-awsecsfargate-gcp-cloud-run-etc) for detailed steps.

---

## 📦 Project Structure

```
smart-municipal-corporation/
├── smart-municipal-backend/          # Node.js API
│   ├── controllers/                  # Route handlers
│   ├── models/                       # Sequelize models
│   ├── middleware/                   # Auth, validation, error handling
│   ├── utils/                        # Helpers (predictions, auth, migrations)
│   ├── migrations/                   # Database schema changes
│   ├── logs/                         # Runtime logs
│   ├── Dockerfile                    # Container image
│   └── package.json                  # Dependencies
│
├── smart-municipal-ai/               # Python FastAPI Service
│   ├── api/                          # FastAPI routers
│   ├── models/                       # ML models (prediction, sentiment)
│   ├── utils/                        # Data processing, charts
│   ├── Dockerfile                    # Container image
│   └── requirements.txt              # Python dependencies
│
├── pages/                            # Frontend HTML
│   ├── dashboard.html
│   ├── complaints.html
│   ├── login.html
│   └── ...
│
├── docker-compose.yml                # Multi-service orchestration
├── DEPLOYMENT_GUIDE.md               # Detailed deployment instructions
├── API_DOCUMENTATION.md              # OpenAPI/REST docs
└── README.md                         # This file
```

---

## 🐛 Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED 127.0.0.1:5432` | DB not running | Check `docker-compose ps` or start PostgreSQL |
| `ECONNREFUSED http://localhost:8000` | AI service down | Check `docker-compose logs ai-service` |
| `Invalid token` | Expired or wrong secret | Login again or check JWT_ACCESS_SECRET in .env |
| `Too many requests` | Rate limited | Wait 15 minutes or restart service |
| `Validation failed` | Invalid input | Check error response for field details |

More help: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#troubleshooting)

---

## 📞 Support

**For issues:**
1. Check logs: `docker-compose logs <service>`
2. Verify environment: `cat .env` (sanitized)
3. Run health checks: `curl http://localhost:5000/api/health`
4. Check database: `docker-compose exec db psql -U municipal -d smart_municipal`

---

## 📝 License

Proprietary — Smart Municipal Corporation Internal Use Only

---

## 🎯 Roadmap

### Phase 2 (Planned)
- [ ] Mobile app (React Native)
- [ ] Advanced analytics (Tableau/Metabase)
- [ ] SORT/DeepSORT vehicle tracking
- [ ] Citizen sentiment dashboard
- [ ] SMS/WhatsApp notification

### Phase 3 (Future)
- [ ] Computer vision for asset management
- [ ] Federated learning for privacy
- [ ] GraphQL API support
- [ ] Multi-language support (20+ languages)

---

**Deployment Ready: January 7, 2026**  
**Version: 1.0.0-production**  
**Next Review: April 7, 2026**
