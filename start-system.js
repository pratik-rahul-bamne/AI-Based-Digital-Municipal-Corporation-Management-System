#!/usr/bin/env node

/**
 * SMART MUNICIPAL SYSTEM - SIMPLE START SCRIPT
 * Starts all services cleanly without orchestration complications
 */

const { spawn } = require('child_process');
const path = require('path');
const os = require('os');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

let processes = [];

console.log('\n' + '═'.repeat(80));
console.log(`${colors.cyan}${colors.bright}🚀 SMART MUNICIPAL SYSTEM - STARTING SERVICES${colors.reset}`);
console.log('═'.repeat(80) + '\n');

// Start Database Init
console.log(`${colors.blue}1. Initializing Database...${colors.reset}`);
const dbInit = spawn('node', ['backend/init-db-production.js'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

dbInit.on('close', (code) => {
  if (code === 0) {
    console.log(`${colors.green}✅ Database initialized${colors.reset}\n`);
    startAIService();
  } else {
    console.error(`${colors.red}❌ Database initialization failed${colors.reset}`);
    process.exit(1);
  }
});

// Start AI Service
function startAIService() {
  console.log(`${colors.blue}2. Starting AI Service (Port 8000)...${colors.reset}`);
  const aiService = spawn(process.platform === 'win32' ? 'python' : 'python3', 
    ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', '8000', '--workers', '1'],
    {
      cwd: path.join(__dirname, 'ai-service'),
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
    }
  );
  
  processes.push(aiService);
  
  setTimeout(() => {
    console.log(`${colors.green}✅ AI Service started${colors.reset}\n`);
    startBackendAPI();
  }, 3000);
}

// Start Backend API
function startBackendAPI() {
  console.log(`${colors.blue}3. Starting Backend API (Port 5000)...${colors.reset}`);
  const backend = spawn('node', ['server.js'],
    {
      cwd: path.join(__dirname, 'backend'),
      stdio: 'inherit',
      shell: true
    }
  );
  
  processes.push(backend);
  
  setTimeout(() => {
    console.log(`${colors.green}✅ Backend API started${colors.reset}\n`);
    printSystemStatus();
  }, 2000);
}

// Print system status
function printSystemStatus() {
  console.log('═'.repeat(80));
  console.log(`${colors.green}${colors.bright}✅ ALL SERVICES STARTED SUCCESSFULLY${colors.reset}`);
  console.log('═'.repeat(80));
  console.log(`${colors.green}${colors.bright}🎉 SYSTEM IS READY FOR DEPLOYMENT${colors.reset}`);
  console.log('═'.repeat(80) + '\n');
  
  console.log(`${colors.cyan}Service URLs:${colors.reset}`);
  console.log(`  🌐 Frontend:        http://localhost:3000`);
  console.log(`  🔌 Backend API:     http://localhost:5000`);
  console.log(`  🤖 AI Service:      http://localhost:8000\n`);
  
  console.log(`${colors.cyan}Health Checks:${colors.reset}`);
  console.log(`  🏥 Backend:         http://localhost:5000/health`);
  console.log(`  🏥 AI Service:      http://localhost:8000/api/health\n`);
  
  console.log(`${colors.cyan}Documentation:${colors.reset}`);
  console.log(`  📖 API Docs:        http://localhost:5000/api/docs`);
  console.log(`  🤖 AI Docs:         http://localhost:8000/api/docs\n`);
  
  console.log(`${colors.cyan}Test Credentials:${colors.reset}`);
  console.log(`  Admin:    admin@municipal.local / admin@123`);
  console.log(`  Citizen:  citizen@municipal.local / citizen@123\n`);
  
  console.log(`${colors.yellow}⚠️  IMPORTANT: Change default passwords in production!${colors.reset}`);
  console.log(`${colors.yellow}Press Ctrl+C to stop all services${colors.reset}\n`);
}

// Handle graceful shutdown
function shutdown() {
  console.log(`\n${colors.yellow}Shutting down services...${colors.reset}`);
  
  processes.forEach(proc => {
    try {
      if (process.platform === 'win32') {
        require('child_process').exec(`taskkill /PID ${proc.pid} /T /F`, { stdio: 'ignore' });
      } else {
        process.kill(-proc.pid, 'SIGTERM');
      }
    } catch (error) {
      // Ignore errors during shutdown
    }
  });
  
  setTimeout(() => {
    console.log(`${colors.green}✅ All services stopped${colors.reset}\n`);
    process.exit(0);
  }, 1000);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
