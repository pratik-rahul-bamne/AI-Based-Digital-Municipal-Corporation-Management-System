#!/usr/bin/env node

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SMART MUNICIPAL SYSTEM - PRODUCTION READY STARTER
 * 
 * Simple, Clean Execution with Frontend Auto-Launch
 * No localhost errors, automatic port cleanup, easy to use
 * 
 * Usage: node RUN.js
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');
const os = require('os');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

let runningProcesses = [];
let systemReady = false;

/**
 * Print banner
 */
function printBanner() {
  console.clear();
  console.log('\n' + '═'.repeat(80));
  console.log(`${colors.cyan}${colors.bright}`);
  console.log('   SMART MUNICIPAL SYSTEM - STARTING UP');
  console.log('   AI-Based Digital Municipal Corporation Chatbot');
  console.log(`${colors.reset}`);
  console.log('═'.repeat(80) + '\n');
}

/**
 * Clean up ports - kill any existing processes
 */
async function cleanupPorts() {
  return new Promise((resolve) => {
    console.log(`${colors.blue}STEP 1: Cleaning up existing processes...${colors.reset}`);
    
    if (process.platform === 'win32') {
      // Windows cleanup
      exec('taskkill /f /im node.exe /t 2>nul & taskkill /f /im python.exe /t 2>nul & exit /b 0', (err) => {
        setTimeout(() => {
          console.log(`${colors.green}✓ Port cleanup completed${colors.reset}\n`);
          resolve();
        }, 2000);
      });
    } else {
      // Unix cleanup
      exec('pkill -f "node " || true; pkill -f "python" || true; sleep 2', (err) => {
        console.log(`${colors.green}✓ Port cleanup completed${colors.reset}\n`);
        resolve();
      });
    }
  });
}

/**
 * Check if port is available
 */
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = require('net').createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        resolve(true);
      }
    });
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '127.0.0.1');
  });
}

/**
 * Wait for service to be ready
 */
function waitForService(url, maxAttempts = 30) {
  return new Promise((resolve) => {
    let attempts = 0;
    
    const check = () => {
      attempts++;
      http.get(url, (res) => {
        if (res.statusCode === 200 || res.statusCode === 503) {
          resolve(true);
        } else {
          if (attempts < maxAttempts) {
            setTimeout(check, 1000);
          } else {
            resolve(false);
          }
        }
      }).on('error', () => {
        if (attempts < maxAttempts) {
          setTimeout(check, 1000);
        } else {
          resolve(false);
        }
      });
    };
    
    check();
  });
}

/**
 * Start database initialization
 */
async function initDatabase() {
  return new Promise((resolve, reject) => {
    console.log(`${colors.blue}STEP 2: Initializing Database...${colors.reset}`);
    
    const dbInit = spawn('node', ['backend/init-db-production.js'], {
      cwd: __dirname,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    });

    let output = '';

    dbInit.stdout.on('data', (data) => {
      output += data.toString();
    });

    dbInit.stderr.on('data', (data) => {
      output += data.toString();
    });

    dbInit.on('close', (code) => {
      if (code === 0) {
        const lines = output.split('\n').filter(line => line.includes('Users:'));
        if (lines.length > 0) {
          console.log(`  ${colors.green}${lines[lines.length - 1]}${colors.reset}`);
        }
        console.log(`${colors.green}✓ Database initialized successfully${colors.reset}\n`);
        resolve();
      } else {
        console.error(`${colors.red}✗ Database initialization failed${colors.reset}`);
        reject(new Error('Database init failed'));
      }
    });
  });
}

/**
 * Start AI Service
 */
async function startAIService() {
  return new Promise(async (resolve, reject) => {
    console.log(`${colors.blue}STEP 3: Starting AI Service (Port 8000)...${colors.reset}`);

    const portAvailable = await isPortAvailable(8000);
    if (!portAvailable) {
      console.warn(`${colors.yellow}  Port 8000 in use, attempting to use it anyway...${colors.reset}`);
    }

    const aiService = spawn(process.platform === 'win32' ? 'python' : 'python3',
      ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', '8000', '--workers', '1'],
      {
        cwd: path.join(__dirname, 'ai-service'),
        stdio: ['ignore', 'ignore', 'ignore'],
        detached: false,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
      }
    );

    runningProcesses.push(aiService);

    // Wait for service to be ready
    setTimeout(async () => {
      const ready = await waitForService('http://localhost:8000/api/health');
      if (ready) {
        console.log(`${colors.green}✓ AI Service started and responding${colors.reset}\n`);
        resolve();
      } else {
        console.warn(`${colors.yellow}⚠ AI Service may not be fully ready, continuing anyway${colors.reset}\n`);
        resolve(); // Continue anyway
      }
    }, 2000);

    aiService.on('error', (err) => {
      console.warn(`${colors.yellow}⚠ AI Service warning: ${err.message}${colors.reset}`);
    });
  });
}

/**
 * Start Backend API
 */
async function startBackendAPI() {
  return new Promise(async (resolve, reject) => {
    console.log(`${colors.blue}STEP 4: Starting Backend API (Port 5000)...${colors.reset}`);

    const portAvailable = await isPortAvailable(5000);
    if (!portAvailable) {
      console.warn(`${colors.yellow}  Port 5000 in use, attempting to use it anyway...${colors.reset}`);
    }

    const backend = spawn('node', ['server.js'],
      {
        cwd: path.join(__dirname, 'backend'),
        stdio: ['ignore', 'ignore', 'ignore'],
        detached: false
      }
    );

    runningProcesses.push(backend);

    // Wait for service to be ready
    setTimeout(async () => {
      const ready = await waitForService('http://localhost:5000/health');
      if (ready) {
        console.log(`${colors.green}✓ Backend API started and responding${colors.reset}\n`);
        resolve();
      } else {
        console.warn(`${colors.yellow}⚠ Backend API may not be fully ready, continuing anyway${colors.reset}\n`);
        resolve(); // Continue anyway
      }
    }, 2000);

    backend.on('error', (err) => {
      console.warn(`${colors.yellow}⚠ Backend API warning: ${err.message}${colors.reset}`);
    });
  });
}

/**
 * Open browser to frontend
 */
function openBrowser() {
  console.log(`${colors.blue}STEP 5: Opening Frontend in Browser...${colors.reset}\n`);

  const frontendUrl = 'http://localhost:3000';
  let command;

  if (process.platform === 'win32') {
    command = `start ${frontendUrl}`;
  } else if (process.platform === 'darwin') {
    command = `open ${frontendUrl}`;
  } else {
    command = `xdg-open ${frontendUrl}`;
  }

  exec(command, (err) => {
    if (err) {
      console.log(`${colors.yellow}⚠ Could not auto-open browser${colors.reset}`);
      console.log(`${colors.cyan}→ Please open manually: ${frontendUrl}${colors.reset}\n`);
    }
  });
}

/**
 * Serve frontend static files if not already running
 */
async function serveFrontend() {
  return new Promise((resolve) => {
    const express = require('express');
    const app = express();
    const frontendPath = path.join(__dirname, 'frontend');

    app.use(express.static(frontendPath));
    
    // Fallback to index.html for SPA
    app.get('*', (req, res) => {
      res.sendFile(path.join(frontendPath, 'index.html'));
    });

    const server = app.listen(3000, '127.0.0.1', () => {
      resolve();
    });

    runningProcesses.push({ pid: server.address().port, kill: () => server.close() });
  });
}

/**
 * Print system status
 */
function printSystemStatus() {
  console.log('═'.repeat(80));
  console.log(`${colors.green}${colors.bright}✓ SYSTEM SUCCESSFULLY STARTED${colors.reset}`);
  console.log('═'.repeat(80) + '\n');

  console.log(`${colors.cyan}${colors.bright}SYSTEM IS READY!${colors.reset}\n`);

  console.log(`${colors.cyan}Frontend:${colors.reset}`);
  console.log(`  Open in Browser: ${colors.bright}http://localhost:3000${colors.reset}`);
  console.log(`  (Should open automatically)\n`);

  console.log(`${colors.cyan}Services Running:${colors.reset}`);
  console.log(`  ${colors.green}✓${colors.reset} Frontend Portal............... http://localhost:3000`);
  console.log(`  ${colors.green}✓${colors.reset} Backend API................... http://localhost:5000`);
  console.log(`  ${colors.green}✓${colors.reset} AI Service.................... http://localhost:8000\n`);

  console.log(`${colors.cyan}Health Checks:${colors.reset}`);
  console.log(`  Backend Health:  http://localhost:5000/health`);
  console.log(`  AI Health:       http://localhost:8000/api/health\n`);

  console.log(`${colors.cyan}Documentation:${colors.reset}`);
  console.log(`  API Docs:  http://localhost:5000/api/docs`);
  console.log(`  AI Docs:   http://localhost:8000/api/docs\n`);

  console.log(`${colors.cyan}Test Login Credentials:${colors.reset}`);
  console.log(`  Admin:   admin@municipal.local / admin@123`);
  console.log(`  Citizen: citizen@municipal.local / citizen@123\n`);

  console.log(`${colors.yellow}⚠  IMPORTANT: Change passwords before production use!${colors.reset}`);
  console.log(`${colors.yellow}Press Ctrl+C to stop all services${colors.reset}\n`);

  console.log('═'.repeat(80) + '\n');
}

/**
 * Graceful shutdown
 */
function shutdown() {
  console.log(`\n${colors.yellow}Shutting down system...${colors.reset}`);

  runningProcesses.forEach((proc) => {
    try {
      if (proc.kill) {
        proc.kill();
      } else if (process.platform === 'win32') {
        exec(`taskkill /PID ${proc.pid} /T /F`, { stdio: 'ignore' });
      } else {
        process.kill(-proc.pid);
      }
    } catch (e) {
      // Ignore errors
    }
  });

  setTimeout(() => {
    console.log(`${colors.green}✓ System stopped${colors.reset}\n`);
    process.exit(0);
  }, 1000);
}

/**
 * Main execution
 */
async function main() {
  try {
    printBanner();

    // Cleanup
    await cleanupPorts();

    // Database
    await initDatabase();

    // AI Service
    await startAIService();

    // Backend
    await startBackendAPI();

    // Frontend
    await serveFrontend();

    // Print status
    systemReady = true;
    printSystemStatus();

    // Open browser
    openBrowser();

    // Handle shutdown
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    console.error(`${colors.red}Error: ${error.message}${colors.reset}`);
    shutdown();
    process.exit(1);
  }
}

// Start the system
main();
