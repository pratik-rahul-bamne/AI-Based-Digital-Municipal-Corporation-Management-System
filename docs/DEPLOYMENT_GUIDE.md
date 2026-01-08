# Smart Municipal Corporation Platform — Production Deployment Guide

## Overview

A modern, AI-powered municipal service management system featuring intelligent complaint triage, predictive analytics, and automated workflow automation.

**Current Status:** Market-ready prototype with core features implemented and hardened for production use.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (HTML/CSS/JS)              │
│         (Dashboard, Complaint Form, Analytics Page)      │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP/REST
┌──────────────────────────▼──────────────────────────────┐
│              Node.js Backend API (Express)               │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ Routes: Auth, Complaints, Certificates, Feedback    │ │
│  │ Middleware: JWT Auth, Validation, Error Handling    │ │
│  │ Features: Input validation, Rate limiting, Logging  │ │
│  └──────────────────┬────────────────────────────────┬─┘ │
│                     │ REST                           │    │
│                     │ (async enrichment)            │    │
└─────────┬───────────┴──────────────────┬──────────────┘   │
          │                              │
          │ PostgreSQL                   │ Async Calls
          │                              │
    ┌─────▼───────┐         ┌────────────▼──────────────┐
    │  Database   │         │  Python AI Service        │
    │  (Complex   │         │  (FastAPI)                │
    │   Queries)  │         │  - Prediction API         │
    │             │         │  - Sentiment Analysis     │
    │ - Users     │         │  - Analytics              │
    │ - Complaints│         │  - NLP Chatbot            │
    │ - Feedback  │         └────────────────────────────┘
    │ - Logs      │
    │ - Metrics   │
    └─────────────┘
```

### Key Components

1. **Frontend:** Static HTML/CSS/JS with Chart.js visualization
2. **Backend:** Node.js + Express with JWT auth, validation, rate limiting
3. **AI Service:** Python FastAPI with YOLO, ML models, NLP
4. **Database:** PostgreSQL (production) / SQLite (dev)
5. **Logging:** File-based + Prediction explainability logs

---

## Deployment Methods

### Option 1: Docker Compose (Recommended for Production)

**Prerequisites:**
- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB RAM minimum, 4GB recommended

**Setup:**
```bash
# Clone/navigate to project
cd smart-municipal-corporation

# Copy environment template
cp smart-municipal-backend/.env.template .env

# Edit .env with your secrets
nano .env

# Build and start services
docker-compose up -d

# Run migrations
docker-compose exec backend npm run migrate

# Verify health
curl http://localhost:5000/api/health
curl http://localhost:8000/api/health
```

**Services started:**
- PostgreSQL on `:5432`
- Python AI on `:8000`
- Node Backend on `:5000`
- (Optional) Nginx on `:80` (profile=production)

**Logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f ai-service
docker-compose logs -f db
```

**Stop services:**
```bash
docker-compose down
```

### Option 2: Local Development Setup

**Prerequisites:**
- Node.js 18+
- Python 3.9+
- PostgreSQL 13+

**Backend Setup:**
```bash
cd smart-municipal-backend

# Install dependencies
npm install

# Configure environment
cp .env.template .env
nano .env  # Update DB and JWT secrets

# Run migrations
npm run migrate

# Start backend
npm run dev  # Development with nodemon
# or
npm start    # Production
```

**AI Service Setup:**
```bash
cd smart-municipal-ai

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Linux/macOS
# or
.venv\Scripts\Activate.ps1  # Windows

# Install dependencies
pip install -r requirements.txt

# Start service
python main.py
```

**Frontend:**
```bash
# Serve HTML files (Python simple server or any static server)
python -m http.server 3000 --directory .
# Visit http://localhost:3000
```

### Option 3: Cloud Deployment (AWS ECS/Fargate, GCP Cloud Run, etc.)

**General steps:**
1. Push Docker images to container registry (ECR, GCR, DockerHub)
2. Set up RDS PostgreSQL instance
3. Deploy backend and AI services as containerized services
4. Configure CloudFront + ALB for routing
5. Set environment variables in service configuration
6. Enable logging to CloudWatch/Stackdriver
7. Configure auto-scaling policies

---

## Configuration

### Environment Variables

**Critical (must set before deployment):**
```
NODE_ENV=production
JWT_ACCESS_SECRET=<generate-random-32-char-string>
JWT_REFRESH_SECRET=<generate-random-32-char-string>
DB_PASSWORD=<strong-password>
SMTP_PASSWORD=<email-app-password>
```

**Database:**
```
DB_HOST=db  # Inside Docker; localhost for local
DB_USER=municipal
DB_PASSWORD=<secure-password>
DB_NAME=smart_municipal
DB_PORT=5432
```

**Email (Gmail example):**
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=<app-specific-password>  # Enable 2FA, generate app password
```

**Generate secure secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Database Migrations

**Run migrations on startup:**
```bash
npm run migrate
```

**Migrations included:**
- `001_add_prediction_field.js` — Adds prediction JSON field to complaints

**Create new migration:**
```bash
npm run create-migration <name>
```

---

## API Documentation

### Health Check
```bash
curl http://localhost:5000/api/health
curl http://localhost:8000/api/health
```

### Authentication

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "mobile": "1234567890",
    "password": "SecurePass123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
# Returns: { token, refreshToken }
```

**Use token:**
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <token>"
```

### Complaints

**Create:**
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Water Supply",
    "title": "No water in Ward 5",
    "description": "Water supply discontinued for 3 days",
    "ward": "Ward-5",
    "location": "Downtown"
  }'
```

**List (with prediction data):**
```bash
curl "http://localhost:5000/api/complaints?page=1&limit=20" \
  -H "Authorization: Bearer <token>"
```

**Response includes prediction object:**
```json
{
  "success": true,
  "data": {
    "complaints": [
      {
        "id": 1,
        "category": "Water Supply",
        "priority": "high",
        "status": "pending",
        "prediction": {
          "overall_risk": "high",
          "overall_risk_score": 65.5,
          "water_shortage": {...},
          "garbage_issue": {...}
        }
      }
    ]
  }
}
```

### Predictions

**Get ward predictions:**
```bash
curl http://localhost:8000/api/prediction/ward \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"ward_id": "Ward-5", "month": 1}'
```

**Get all wards:**
```bash
curl "http://localhost:8000/api/prediction/all-wards?month=1"
```

**Get alerts:**
```bash
curl "http://localhost:8000/api/prediction/alerts?threshold=50"
```

---

## Security Checklist

- [ ] Change all JWT secrets to random 32+ character strings
- [ ] Set strong database password (20+ characters, mix of character types)
- [ ] Configure SMTP credentials (Gmail, SendGrid, etc.)
- [ ] Enable HTTPS/TLS in production (use nginx + Let's Encrypt)
- [ ] Set `NODE_ENV=production`
- [ ] Enable rate limiting (configured in `authUtils.js`)
- [ ] Configure CORS whitelist (frontend URL only)
- [ ] Set up firewall rules (only expose 80, 443; internal DB on 5432)
- [ ] Enable database backups (daily, with point-in-time recovery)
- [ ] Configure audit logging for admin actions
- [ ] Set up intrusion detection / WAF
- [ ] Regular dependency updates: `npm audit`, `pip audit`

---

## Performance & Monitoring

### Logging
- **Backend logs:** `smart-municipal-backend/logs/`
- **Predictions:** `smart-municipal-backend/logs/predictions.log` (explainability)
- **AI logs:** `smart-municipal-ai/logs/`

### Metrics to Monitor
1. API response time (target: <500ms P95)
2. Database query latency
3. AI service inference time
4. Error rate (target: <1%)
5. CPU/Memory usage
6. Disk space (logs grow over time)

### Optimization Tips
- Use connection pooling (Sequelize default: 5 connections)
- Cache frequently accessed data (Redis optional)
- Batch AI prediction calls when possible
- Implement pagination for list endpoints (default: 20 items)
- Use database indexes on `user_id`, `status`, `ward`, `category`

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Fix:** Ensure PostgreSQL is running and credentials are correct in `.env`

### AI Service Unavailable
```
Error: ECONNREFUSED http://localhost:8000
```
**Fix:** Start Python AI service or check Docker logs:
```bash
docker-compose logs ai-service
```

### JWT Token Expired
```
Error: Token expired
```
**Fix:** Use refresh token to get new access token:
```bash
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<refresh-token>"}'
```

### Rate Limited
```
Error: Too many requests, please try again later.
```
**Fix:** Wait 15 minutes or restart service (clears in-memory rate limit)

---

## Testing

**Run tests:**
```bash
npm test
```

**Coverage:**
```bash
npm run test:coverage
```

**Integration tests** cover:
- Authentication flow (register, login, refresh)
- Complaint CRUD with validation
- Error handling for all status codes
- Rate limiting
- AI prediction integration
- Database migrations

---

## Backup & Recovery

### Database Backup (PostgreSQL)
```bash
# Automated daily backup (Docker)
docker-compose exec db pg_dump -U municipal smart_municipal > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U municipal -d smart_municipal < backup_20260107.sql
```

### File Backups
```bash
# Backup logs and uploads
tar -czf backup_data_$(date +%Y%m%d).tar.gz \
  smart-municipal-backend/logs \
  smart-municipal-backend/uploads
```

### Retention Policy
- **Database:** 30-day retention with daily snapshots
- **Logs:** 7-day local, 90-day archived
- **Uploads:** 1-year retention with monthly archives

---

## Scaling Recommendations

**Current Capacity (Single Instance):**
- ~1,000 concurrent users
- ~100 complaints/day
- ~10,000 predictions/day

**Scale Horizontally:**
1. Deploy multiple backend instances behind load balancer (ALB/NLB)
2. Use managed database (RDS with Multi-AZ)
3. Add Redis for session + prediction caching
4. Deploy multiple AI service instances
5. Use CDN for static files (CloudFront, Cloudflare)

**Scale Vertically:**
- Increase server RAM: 2GB → 4GB → 8GB
- Increase CPU cores: 1 → 2 → 4
- Use compute-optimized instances for AI service

---

## Support & Maintenance

### Regular Tasks
- **Weekly:** Check error logs, update dependencies
- **Monthly:** Database optimization, backup verification
- **Quarterly:** Security audit, performance review
- **Annually:** Disaster recovery drill

### Contact
For issues or questions, refer to:
- Backend logs: `logs/app_*.log`
- Prediction logs: `logs/predictions.log`
- Error middleware provides detailed stack traces (development only)

---

## License & Legal

This system is deployed for Smart Municipal Corporation internal use. See LICENSE file for details.

---

**Deployment Date:** 2026-01-07  
**Last Updated:** 2026-01-07  
**Version:** 1.0.0-production
