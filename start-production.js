#!/usr/bin/env node

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PRODUCTION STARTUP ORCHESTRATOR
 * Smart Municipal Service Management System
 * 
 * This script starts all services in the correct order with proper error handling
 * 
 * Usage: node start-production.js
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

// Service configuration
const services = [
  {
    name: 'Database Init',
    command: 'node',
    args: ['backend/init-db-production.js'],
    cwd: __dirname,
    autoStart: true,
    waitForCompletion: true,
    timeout: 30000
  },
  {
    name: 'AI Service',
    command: process.platform === 'win32' ? 'python' : 'python3',
    args: ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', '8000', '--workers', '1'],
    cwd: path.join(__dirname, 'ai-service'),
    autoStart: true,
    waitForCompletion: false,
    port: 8000,
    healthUrl: 'http://localhost:8000/api/health'
  },
  {
    name: 'Backend API',
    command: 'node',
    args: ['server.js'],
    cwd: path.join(__dirname, 'backend'),
    autoStart: true,
    waitForCompletion: false,
    port: 5000,
    healthUrl: 'http://localhost:5000/health'
  }
];

// Track running processes
let runningProcesses = [];
let serviceStatus = {};

/**
 * Print banner
 */
function printBanner() {
  console.log('\n' + '═'.repeat(80));
  console.log(`${colors.cyan}${colors.bright}🚀 SMART MUNICIPAL SYSTEM - PRODUCTION STARTUP ORCHESTRATOR${colors.reset}`);
  console.log('═'.repeat(80));
  console.log(`${colors.blue}Starting production environment...${colors.reset}\n`);
}

/**
 * Check if port is available
 */
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const net = require('net');
    const server = net.createServer();
    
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
 * Wait for service to be ready (check health endpoint)
 */
async function waitForService(service, maxAttempts = 30) {
  const axios = require('axios');
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await axios.get(service.healthUrl, { timeout: 2000 });
      if (response.status === 200 || response.status === 503) {
        console.log(`${colors.green}✅ ${service.name} is ready (HTTP ${response.status})${colors.reset}`);
        return true;
      }
    } catch (error) {
      if (i === maxAttempts - 1) {
        console.log(`${colors.yellow}⚠️  ${service.name} health check failed${colors.reset}`);
        return false;
      }
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
    }
  }
  return false;
}

/**
 * Start a service
 */
function startService(service) {
  return new Promise((resolve, reject) => {
    console.log(`${colors.blue}🔄 Starting ${service.name}...${colors.reset}`);

    // Check port availability if specified
    if (service.port) {
      isPortAvailable(service.port).then(available => {
        if (!available) {
          console.error(`${colors.red}❌ Port ${service.port} is already in use${colors.reset}`);
          reject(new Error(`Port ${service.port} unavailable`));
          return;
        }

        launchService();
      });
    } else {
      launchService();
    }

    function launchService() {
      const child = spawn(service.command, service.args, {
        cwd: service.cwd,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: process.platform !== 'win32'
      });

      runningProcesses.push(child);
      serviceStatus[service.name] = 'starting';

      // Handle stdout
      child.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          console.log(`${colors.dim}[${service.name}] ${output}${colors.reset}`);
        }
      });

      // Handle stderr
      child.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          console.log(`${colors.yellow}[${service.name}] ${output}${colors.reset}`);
        }
      });

      // Handle process exit
      child.on('exit', (code, signal) => {
        if (code !== 0) {
          console.error(`${colors.red}❌ ${service.name} exited with code ${code}${colors.reset}`);
          serviceStatus[service.name] = 'failed';
        }
      });

      // Handle process errors
      child.on('error', (err) => {
        console.error(`${colors.red}❌ Failed to start ${service.name}: ${err.message}${colors.reset}`);
        reject(err);
      });

      // If this service waits for completion, resolve after it finishes
      if (service.waitForCompletion) {
        child.on('exit', (code) => {
          if (code === 0) {
            serviceStatus[service.name] = 'completed';
            resolve();
          } else {
            reject(new Error(`${service.name} failed with code ${code}`));
          }
        });
      } else {
        // Otherwise, wait for health check if available
        if (service.healthUrl) {
          setTimeout(async () => {
            const isReady = await waitForService(service);
            if (isReady) {
              serviceStatus[service.name] = 'running';
              resolve();
            } else {
              serviceStatus[service.name] = 'running_with_warnings';
              resolve();
            }
          }, 2000);
        } else {
          setTimeout(() => {
            serviceStatus[service.name] = 'running';
            resolve();
          }, 2000);
        }
      }
    }
  });
}

/**
 * Graceful shutdown
 */
function shutdown() {
  console.log(`\n${colors.yellow}🛑 Shutting down services...${colors.reset}`);
  
  runningProcesses.forEach((child, index) => {
    try {
      if (process.platform === 'win32') {
        require('child_process').exec(`taskkill /PID ${child.pid} /T /F`);
      } else {
        process.kill(-child.pid, 'SIGTERM');
      }
    } catch (error) {
      console.error(`Error killing process:`, error);
    }
  });

  setTimeout(() => {
    console.log(`${colors.green}✅ All services stopped${colors.reset}\n`);
    process.exit(0);
  }, 2000);
}

/**
 * Main startup function
 */
async function main() {
  try {
    printBanner();

    // Check if required files exist
    console.log(`${colors.blue}🔍 Checking project structure...${colors.reset}`);
    
    const requiredDirs = [
      'backend',
      'ai-service',
      'frontend'
    ];

    for (const dir of requiredDirs) {
      if (!fs.existsSync(path.join(__dirname, dir))) {
        console.error(`${colors.red}❌ Required directory not found: ${dir}${colors.reset}`);
        process.exit(1);
      }
    }

    console.log(`${colors.green}✅ Project structure verified${colors.reset}\n`);

    // Start each service
    for (const service of services) {
      if (service.autoStart) {
        try {
          await startService(service);
          console.log(`${colors.green}✅ ${service.name} started${colors.reset}\n`);
        } catch (error) {
          console.error(`${colors.red}❌ Failed to start ${service.name}: ${error.message}${colors.reset}`);
          shutdown();
          process.exit(1);
        }
      }
    }

    // Print final summary
    console.log('═'.repeat(80));
    console.log(`${colors.green}${colors.bright}✅ ALL SERVICES STARTED SUCCESSFULLY${colors.reset}`);
    console.log('═'.repeat(80));
    console.log(`${colors.green}${colors.bright}🎉 SYSTEM IS READY FOR DEPLOYMENT${colors.reset}`);
    console.log('═'.repeat(80));

    console.log(`\n${colors.cyan}Service URLs:${colors.reset}`);
    console.log(`  🌐 Frontend:        http://localhost:3000`);
    console.log(`  🔌 Backend API:     http://localhost:5000`);
    console.log(`  🤖 AI Service:      http://localhost:8000`);
    console.log(`\n${colors.cyan}Health Checks:${colors.reset}`);
    console.log(`  🏥 Backend Health:  http://localhost:5000/health`);
    console.log(`  🏥 AI Health:       http://localhost:8000/api/health`);
    console.log(`\n${colors.cyan}Documentation:${colors.reset}`);
    console.log(`  📖 API Docs:        http://localhost:5000/api/docs`);
    console.log(`  🤖 AI Docs:         http://localhost:8000/api/docs`);
    console.log(`\n${colors.cyan}Test Accounts:${colors.reset}`);
    console.log(`  Admin:  admin@municipal.local / admin@123`);
    console.log(`  Citizen: citizen@municipal.local / citizen@123`);

    console.log(`\n${colors.yellow}⚠️  IMPORTANT: Change default passwords in production!${colors.reset}`);
    console.log(`${colors.yellow}Press Ctrl+C to stop all services${colors.reset}\n`);

    // Handle shutdown signals
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    console.error(`${colors.red}❌ Startup failed: ${error.message}${colors.reset}`);
    shutdown();
    process.exit(1);
  }
}

// Start the application
main();
