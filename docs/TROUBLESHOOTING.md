# 🔧 Troubleshooting Guide

## Common Issues & Solutions

### ❌ Issue: Port 5000 Already in Use

**Symptoms:**
```
EADDRINUSE: address already in use :::5000
```

**Solutions:**

**Option A: Kill the process**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID 1234 /F
```

**Option B: Change port**
```bash
# Edit smart-municipal-backend/.env
PORT=5001
```

**Option C: Restart computer**
```bash
# Simple but effective
shutdown /r /t 0
```

---

### ❌ Issue: Python Not Found

**Symptoms:**
```
'python' is not recognized as an internal or external command
```

**Solutions:**

**Option A: Install Python**
1. Download from https://www.python.org/
2. **Important**: Check "Add Python to PATH" during installation
3. Restart Command Prompt
4. Test: `python --version`

**Option B: Use full path**
```bash
C:\Users\YourName\AppData\Local\Programs\Python\Python313\python.exe main.py
```

**Option C: Use python3 (if installed)**
```bash
python3 --version
# If works, use: python3 instead of python
```

---

### ❌ Issue: Node.js Not Found

**Symptoms:**
```
'npm' is not recognized as an internal or external command
```

**Solutions:**

**Option A: Install Node.js**
1. Download from https://nodejs.org/ (LTS version)
2. Run installer
3. **Important**: Restart Command Prompt after install
4. Test: `node --version` and `npm --version`

**Option B: Add to PATH**
```bash
# If already installed but not in PATH:
set PATH=%PATH%;C:\Program Files\nodejs
npm --version
```

---

### ❌ Issue: CORS Error in Browser

**Symptoms:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/...' 
from origin 'http://localhost:8000' has been blocked by CORS policy
```

**Solutions:**

**Option A: Use correct port for frontend**
```bash
# Frontend should be on DIFFERENT port than backend
# Correct:
Frontend: 8080 or 3000
Backend:  5000
AI:       8000

# Wrong:
Frontend: 8000  ❌
Backend:  8000  ❌
```

**Option B: Ensure backend is running**
```bash
# Test if backend is accessible
curl http://localhost:5000/api

# If not working, start backend:
START-BACKEND.bat
```

**Option C: Check CORS configuration**
```javascript
// In smart-municipal-backend/.env
FRONTEND_URL=http://localhost:8080
```

---

### ❌ Issue: Database Locked

**Symptoms:**
```
SQLITE_CANTOPEN: unable to open database file
SQLite database disk image is malformed
```

**Solutions:**

**Option A: Delete and reinitialize**
```bash
# Go to backend directory
cd smart-municipal-backend

# Delete old database
del database.sqlite

# Reinitialize
node init-db.js
# or
init-database.bat
```

**Option B: Check file permissions**
```bash
# Make sure you have write access to the directory
# Try running Command Prompt as Administrator
```

**Option C: Restart services**
```bash
# Close all terminals
# Wait 5 seconds
# Run START-ALL.bat again
```

---

### ❌ Issue: npm install Fails

**Symptoms:**
```
npm ERR! code EACCES
npm ERR! syscall access
npm ERR! path ...
```

**Solutions:**

**Option A: Run as Administrator**
```bash
# Right-click Command Prompt → Run as administrator
# Then run npm install
```

**Option B: Clear npm cache**
```bash
npm cache clean --force
npm install
```

**Option C: Delete node_modules and reinstall**
```bash
# In smart-municipal-backend directory
rmdir /s /q node_modules
del package-lock.json
npm install
```

---

### ❌ Issue: pip install Fails

**Symptoms:**
```
ERROR: Could not find a version that satisfies the requirement
```

**Solutions:**

**Option A: Upgrade pip**
```bash
cd smart-municipal-ai
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Option B: Use virtual environment properly**
```bash
# Activate venv first
venv\Scripts\activate

# Then install
pip install -r requirements.txt
```

**Option C: Install one by one**
```bash
pip install fastapi uvicorn pydantic pandas numpy scikit-learn nltk textblob spacy httpx requests
```

---

### ❌ Issue: Module Not Found

**Symptoms:**
```
ModuleNotFoundError: No module named 'fastapi'
```

**Solutions:**

**Option A: Check if venv is activated**
```bash
# Should show (venv) at start of prompt:
(venv) C:\Users\...>

# If not, activate:
venv\Scripts\activate
```

**Option B: Install using correct pip**
```bash
# Make sure using pip from venv
venv\Scripts\pip install fastapi uvicorn
```

**Option C: Use python -m pip**
```bash
python -m pip install -r requirements.txt
```

---

### ❌ Issue: Frontend Shows Blank Page

**Symptoms:**
- Page loads but nothing displays
- Only white screen
- Console errors about API calls

**Solutions:**

**Option A: Check browser console**
```bash
# Press F12 in browser → Console tab
# Look for errors
# Common: "Failed to fetch" = backend not running
```

**Option B: Ensure all services running**
```bash
# Test in separate command prompts:
curl http://localhost:5000/api    # Backend
curl http://localhost:8000         # AI Server
# Both should return JSON
```

**Option C: Clear browser cache**
```bash
# Press Ctrl+Shift+Delete
# Clear all browsing data
# Reload page
```

**Option D: Check API configuration**
```javascript
// Open browser console and check:
console.log(API_CONFIG.API_BASE_URL)
// Should show: http://localhost:5000
```

---

### ❌ Issue: "Address Already in Use" for Multiple Ports

**Symptoms:**
```
Port 5000: Address in use
Port 8000: Address in use
Port 8080: Address in use
```

**Solutions:**

**Option A: Kill all Node/Python processes**
```bash
# Kill all node.js processes
taskkill /F /IM node.exe

# Kill all python processes
taskkill /F /IM python.exe

# Then restart everything
```

**Option B: Check what's using ports**
```bash
# See what's on port 5000
netstat -ano | findstr :5000

# See what's on port 8000
netstat -ano | findstr :8000

# See what's on port 8080
netstat -ano | findstr :8080
```

**Option C: Use different ports**
```bash
# Edit .env files and startup scripts:
BACKEND_PORT=5001
AI_PORT=8001
FRONTEND_PORT=8081
```

---

### ❌ Issue: Email Sending Fails

**Symptoms:**
```
Error sending email: Invalid login credentials
```

**Solutions:**

**Option A: For Gmail**
```bash
# Use App Password, not regular password
# https://myaccount.google.com/apppasswords

# Update .env:
SMTP_USER=your.email@gmail.com
SMTP_PASSWORD=your-app-password-16-chars

# Enable 2-Factor Authentication first!
```

**Option B: For other providers**
```bash
# Common SMTP settings:
# Gmail: smtp.gmail.com:587
# Outlook: smtp.office365.com:587
# Mailgun: smtp.mailgun.org:587

# Update in smart-municipal-backend/.env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASSWORD=your-password
```

**Option C: Disable email for testing**
```bash
# Comment out email sending in code temporarily
# Or set SMTP_USER to empty string in .env
```

---

### ❌ Issue: 404 Errors on API Calls

**Symptoms:**
```
404 Not Found: /api/complaints
```

**Solutions:**

**Option A: Ensure backend is running**
```bash
# In browser console:
fetch('http://localhost:5000/api').then(r => r.json()).then(console.log)

# Should return endpoints list
```

**Option B: Check route spelling**
```javascript
// Correct routes:
/api/auth/login       ✓
/api/complaints       ✓
/api/notices          ✓
/api/certificates     ✓
/api/feedback         ✓

// Common typos:
/api/complains        ❌
/api/noticeboard      ❌
```

**Option C: Verify API is accessible**
```bash
# In command prompt:
curl http://localhost:5000/api/auth/login
```

---

### ❌ Issue: 500 Internal Server Error

**Symptoms:**
```
500 Internal Server Error
```

**Solutions:**

**Option A: Check backend logs**
```bash
# Read the log file:
type smart-municipal-backend/logs/app_*.log

# Or check terminal for error message
```

**Option B: Check database connection**
```bash
# Ensure database.sqlite exists:
dir smart-municipal-backend/database.sqlite

# If missing, reinitialize:
node smart-municipal-backend/init-db.js
```

**Option C: Verify environment variables**
```bash
# Check .env file exists:
type smart-municipal-backend/.env

# Ensure all required variables are set
```

---

### ❌ Issue: Long Load Times

**Symptoms:**
- Page takes 10+ seconds to load
- API calls timing out
- AI server responding slowly

**Solutions:**

**Option A: Check system resources**
```bash
# Open Task Manager (Ctrl+Shift+Esc)
# Check CPU, Memory, Disk usage
# Close unnecessary programs
```

**Option B: Check network**
```bash
# Test connection:
ping localhost
ping 127.0.0.1

# Test ports:
telnet localhost 5000
telnet localhost 8000
```

**Option C: Increase timeout**
```javascript
// In assets/js/api-config.js
TIMEOUT: 60000  // 60 seconds instead of 30
```

---

## 🆘 Emergency Reset

If everything is broken, try this:

```bash
# 1. Close all terminals and browser

# 2. Delete temporary files
cd smart-municipal-backend
del database.sqlite
rmdir /s /q node_modules
rmdir /s /q logs

cd ../smart-municipal-ai
rmdir /s /q venv
rmdir /s /q logs
rmdir /s /q __pycache__

# 3. Run full setup again
cd ..
START-ALL.bat

# 4. Wait 2-3 minutes for everything to install
```

---

## 📋 Debugging Checklist

Before reporting issues:

- [ ] Is Node.js installed? (`node --version`)
- [ ] Is Python installed? (`python --version`)
- [ ] Are all 3 services running? (check 3 terminal windows)
- [ ] Can you access http://localhost:8080?
- [ ] Can you access http://localhost:5000/api?
- [ ] Can you access http://localhost:8000/api/docs?
- [ ] Are there any error messages in console?
- [ ] Have you tried restarting all services?
- [ ] Is database file readable/writable?
- [ ] Do you have internet connection for package installs?

---

## 📞 Getting More Help

1. **Check logs**: `cat smart-municipal-backend/logs/*.log`
2. **Test APIs**: Use Postman or curl to test endpoints
3. **Check configuration**: Review `.env` files
4. **Read documentation**: See SETUP_AND_RUN_GUIDE.md
5. **Review GitHub issues**: If using version control

---

## ✅ Verification Commands

Use these to verify everything is working:

```bash
# Check Node.js
node --version
npm --version

# Check Python
python --version
pip --version

# Check ports (from separate Command Prompt)
curl http://localhost:5000/api
curl http://localhost:8000

# List running processes
tasklist | findstr node
tasklist | findstr python
```

---

**Remember**: Most issues are due to:
1. Port already in use → Kill process or change port
2. Missing dependencies → Run npm install or pip install
3. Service not running → Start it in new terminal
4. Wrong file path → Use absolute paths
5. Firewall blocking → Check Windows Firewall

**If all else fails**: Restart your computer and try again! 🔄

---

Last Updated: January 6, 2026
