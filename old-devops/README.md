# Smart Municipal Portal - Testing & Deployment Guide

Complete Testing & Deployment codebase for AI-Enabled Smart Municipal Web Portal.

## 📁 Folder Structure

```
smart-municipal-devops/
├── tests/
│   ├── frontend.test.js          # Frontend testing (Jest + Playwright)
│   ├── backend.test.js           # Backend API testing (Jest + Supertest)
│   └── chatbot.test.py           # AI chatbot testing (Python unittest)
├── integration/
│   └── api.integration.test.js   # Frontend ↔ Backend integration tests
├── performance/
│   ├── load-test.yml             # Artillery load testing config
│   └── load-test-processor.js    # Load test helper functions
├── security/
│   └── security.test.js          # Security testing (SQL injection, XSS, CSRF)
├── deployment/
│   ├── nginx.conf                # Nginx reverse proxy configuration
│   ├── ecosystem.config.js        # PM2 process manager configuration
│   ├── docker-compose.yml         # Docker container orchestration
│   └── deploy.sh                  # GitHub-based deployment script
├── backup/
│   └── db-backup.sh              # Daily database backup script
├── monitoring/
│   ├── uptime-config.json         # Uptime monitoring configuration
│   ├── error-logging-middleware.js # Error logging middleware
│   └── google-analytics-stub.js   # Google Analytics integration stub
├── .env.example                   # Environment variables template
├── package.json                   # NPM scripts for testing & deployment
└── README.md                      # This file
```

## 🧪 Testing Strategy

### Unit Testing

#### Frontend Tests (`tests/frontend.test.js`)
- **Complaint form validation**: Empty form → error messages
- **Form field validation**: Email, mobile, file size
- **Navigation links**: All links work correctly
- **Language switching**: English ↔ Marathi toggle
- **Notice loading**: JSON loading with fallback message
- **Mobile responsiveness**: UI works on mobile devices
- **Browser compatibility**: Chrome, Firefox, Edge

**Run Frontend Tests:**
```bash
npm run test:frontend
```

#### Backend Tests (`tests/backend.test.js`)
- **Invalid OTP → login denied**: Authentication security
- **User registration**: Validation and duplicate checks
- **Password login**: Credential verification
- **Protected routes**: JWT token validation
- **API endpoints**: All endpoints respond correctly
- **Error handling**: Graceful error responses

**Run Backend Tests:**
```bash
npm run test:backend
```

#### Chatbot Tests (`tests/chatbot.test.py`)
- **Unsupported question → default reply**: Fallback mechanism
- **Supported questions**: Appropriate responses
- **Language support**: Marathi and English
- **Response time**: Performance validation

**Run Chatbot Tests:**
```bash
npm run test:chatbot
```

### Integration Testing

#### API Integration Tests (`integration/api.integration.test.js`)
- **Frontend ↔ Backend**: Form submission flow
- **Backend ↔ Database**: CRUD operations
- **Authentication flow**: Complete login/logout cycle
- **Cross-module integration**: Services work together

**Run Integration Tests:**
```bash
npm run test:integration
```

### Security Testing

#### Security Tests (`security/security.test.js`)
- **SQL Injection Prevention**: All input fields protected
- **XSS Protection**: Script injection blocked
- **CSRF Protection**: Cross-site request forgery prevention
- **Unauthorized admin access → blocked**: Role-based access control
- **Input validation**: All user inputs sanitized
- **Rate limiting**: API abuse prevention

**Run Security Tests:**
```bash
npm run test:security
```

### Performance Testing

#### Load Testing (`performance/load-test.yml`)
- **Concurrent users**: 20-50 users simultaneously
- **Page load times**: Under 2 seconds
- **API response times**: Under 1 second
- **Database performance**: Query optimization
- **Spike testing**: Sudden traffic increases

**Run Load Tests:**
```bash
npm run load-test
```

## 🚀 Deployment Process

### Prerequisites

1. **Server Requirements:**
   - Ubuntu 20.04+ / CentOS 7+ / Debian 10+
   - Node.js 18+ and npm
   - Python 3.8+
   - PostgreSQL 12+ or MySQL 8+
   - Nginx
   - PM2 (Process Manager)
   - Git

2. **Domain Setup:**
   - Domain name (e.g., vitacity.in)
   - DNS A record pointing to server IP
   - SSL certificate (Let's Encrypt recommended)

### Step-by-Step Deployment

#### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Python and pip
sudo apt install -y python3 python3-pip

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2

# Install Git
sudo apt install -y git
```

#### 2. Clone Repository

```bash
cd /var/www
sudo git clone https://github.com/yourusername/smart-municipal-portal.git vitacity.in
cd vitacity.in
```

#### 3. Install Dependencies

```bash
# Backend dependencies
cd smart-municipal-backend
npm install --production

# AI service dependencies
cd ../smart-municipal-ai
pip3 install -r requirements.txt

# DevOps dependencies
cd ../smart-municipal-devops
npm install
```

#### 4. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example ../smart-municipal-backend/.env

# Edit with your values
nano ../smart-municipal-backend/.env
```

**Required Environment Variables:**
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET` (generate strong random secret)
- `EMAIL_USER`, `EMAIL_PASS`
- `FRONTEND_URL`

#### 5. Database Setup

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE smart_municipal_prod;
CREATE USER municipal_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE smart_municipal_prod TO municipal_user;
\q

# Run migrations (if available)
cd smart-municipal-backend
node migrations/migrate.js
```

#### 6. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d vitacity.in -d www.vitacity.in

# Auto-renewal (already configured by certbot)
```

#### 7. Configure Nginx

```bash
# Copy nginx configuration
sudo cp smart-municipal-devops/deployment/nginx.conf /etc/nginx/sites-available/vitacity.in
sudo ln -s /etc/nginx/sites-available/vitacity.in /etc/nginx/sites-enabled/

# Update SSL certificate paths in nginx.conf
sudo nano /etc/nginx/sites-available/vitacity.in

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### 8. Start Services with PM2

```bash
cd smart-municipal-devops/deployment
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup  # Enable PM2 on system boot
```

#### 9. Setup Automated Backups

```bash
# Make backup script executable
chmod +x ../backup/db-backup.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add: 0 2 * * * /var/www/vitacity.in/smart-municipal-devops/backup/db-backup.sh
```

#### 10. GitHub-Based Deployment

```bash
# Run deployment script
cd smart-municipal-devops/deployment
sudo ./deploy.sh production
```

## 📊 Monitoring & Maintenance

### Uptime Monitoring

Configure uptime monitoring using the provided `monitoring/uptime-config.json`:
- Frontend homepage monitoring
- Backend API health checks
- Database connection monitoring
- AI service health checks

**Recommended Services:**
- UptimeRobot (free tier available)
- Pingdom
- StatusCake

### Error Logging

Error logging middleware is automatically integrated:
- Logs location: `/var/www/vitacity.in/logs/`
- Error log: `error.log`
- Access log: `access.log`

**View Logs:**
```bash
# PM2 logs
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/vitacity_error.log
sudo tail -f /var/log/nginx/vitacity_access.log

# Application logs
tail -f /var/www/vitacity.in/logs/error.log
```

### Google Analytics

Integration stub provided in `monitoring/google-analytics-stub.js`:
1. Get GA4 Measurement ID from Google Analytics
2. Replace `G-XXXXXXXXXX` in the stub
3. Include script in frontend HTML

## 🔒 Security Checklist

- [x] SQL injection prevention (parameterized queries)
- [x] XSS protection (input sanitization)
- [x] CSRF protection (tokens/headers)
- [x] Rate limiting (express-rate-limit)
- [x] HTTPS/SSL enabled
- [x] Security headers (Helmet.js)
- [x] JWT token expiration
- [x] Password hashing (bcrypt)
- [x] Environment variables (no secrets in code)
- [x] Database backups (daily)

## 📝 Test Scenarios (All Implemented)

✅ **Complaint form empty → error message**
- Location: `tests/frontend.test.js` - Line 25-50

✅ **Invalid OTP → login denied**
- Location: `tests/backend.test.js` - Line 45-65

✅ **Missing notices JSON → fallback message**
- Location: `tests/frontend.test.js` - Line 180-200

✅ **Unsupported chatbot question → default reply**
- Location: `tests/chatbot.test.py` - Line 45-75

✅ **Unauthorized admin access → blocked**
- Location: `security/security.test.js` - Line 200-220

## 🛠️ Available NPM Scripts

```bash
# Testing
npm test                    # Run all tests
npm run test:frontend       # Frontend tests only
npm run test:backend        # Backend tests only
npm run test:integration    # Integration tests
npm run test:security       # Security tests
npm run test:chatbot        # Chatbot tests
npm run test:coverage       # Generate coverage report

# Linting
npm run lint                # Check code style
npm run lint:fix            # Fix code style issues

# Performance
npm run load-test           # Run load tests

# Deployment
npm run deploy              # Deploy to production
npm run deploy:staging      # Deploy to staging

# PM2 Management
npm run pm2:start          # Start services
npm run pm2:stop           # Stop services
npm run pm2:restart        # Restart services
npm run pm2:logs           # View logs

# Docker
npm run docker:up          # Start containers
npm run docker:down        # Stop containers
npm run docker:logs        # View container logs

# Backup
npm run backup:db          # Manual database backup
```

## 🐳 Docker Deployment (Alternative)

For containerized deployment:

```bash
cd smart-municipal-devops/deployment
docker-compose up -d
```

This starts:
- PostgreSQL database
- Node.js backend
- Python AI service
- Nginx reverse proxy
- Redis cache (optional)

## 📦 Backup & Recovery

### Automated Backups

Daily backups run automatically via cron:
- **Location**: `/var/backups/vitacity.in/database/`
- **Retention**: 30 days
- **Format**: Compressed SQL dumps

### Manual Backup

```bash
npm run backup:db
```

### Restore from Backup

```bash
# Extract backup
gunzip /var/backups/vitacity.in/database/db-backup-YYYYMMDD-HHMMSS.sql.gz

# Restore database
psql -U municipal_user -d smart_municipal_prod < db-backup-YYYYMMDD-HHMMSS.sql
```

## 🔧 Troubleshooting

### Backend not starting
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs smart-municipal-backend

# Restart service
pm2 restart smart-municipal-backend
```

### Database connection errors
```bash
# Test database connection
psql -U municipal_user -d smart_municipal_prod -h localhost

# Check PostgreSQL status
sudo systemctl status postgresql
```

### Nginx errors
```bash
# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/vitacity_error.log

# Reload configuration
sudo systemctl reload nginx
```

## 📚 Additional Resources

- [PM2 Documentation](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Jest Testing Framework](https://jestjs.io/)
- [Playwright Documentation](https://playwright.dev/)

## ✅ Production Readiness Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] SSL certificate installed
- [ ] Database backups automated
- [ ] Monitoring configured
- [ ] Error logging enabled
- [ ] Rate limiting configured
- [ ] Security headers enabled
- [ ] PM2 auto-restart enabled
- [ ] Nginx configured correctly
- [ ] Domain DNS configured
- [ ] Google Analytics integrated (optional)

## 📞 Support

For issues or questions:
- Check logs: `pm2 logs` or `/var/log/nginx/`
- Review test results: `npm test`
- Check deployment script: `deployment/deploy.sh`

---

**Status**: ✅ Production Ready  
**Last Updated**: 2024  
**Version**: 1.0.0

