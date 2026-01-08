/**
 * Server Entry Point
 * Starts the Express server and initializes database connection
 * Production-ready with graceful shutdown and error handling
 */

const app = require('./app');
const { sequelize, testConnection, syncDatabase } = require('./config/db');
const { testEmailConfig } = require('./config/mail');

// Import all models to ensure they are registered
require('./models/User');
require('./models/Complaint');
require('./models/Notice');
require('./models/Certificate');
require('./models/Feedback');
require('./models/ChatbotLog');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

/**
 * Initialize server
 */
const startServer = async () => {
  try {
    // Print startup banner
    console.log('\n' + '═'.repeat(70));
    console.log(`${colors.cyan}🚀 SMART MUNICIPAL SERVICE MANAGEMENT SYSTEM${colors.reset}`);
    console.log(`${colors.cyan}Backend API Server Initialization${colors.reset}`);
    console.log('═'.repeat(70) + '\n');

    // Test database connection
    console.log(`${colors.blue}🔄 Testing database connection...${colors.reset}`);
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error(`${colors.red}❌ Failed to connect to database. Exiting...${colors.reset}`);
      process.exit(1);
    }
    console.log(`${colors.green}✅ Database connection established${colors.reset}`);

    // Sync database models
    if (NODE_ENV === 'development') {
      console.log(`${colors.blue}🔄 Syncing database models (development mode)...${colors.reset}`);
      try {
        await syncDatabase(false); // false = don't force drop
        console.log(`${colors.green}✅ Database models synchronized${colors.reset}`);
      } catch (syncErr) {
        console.warn(`${colors.yellow}⚠️  Skipping sync (schema may already exist): ${syncErr.message}${colors.reset}`);
      }
    } else {
      console.log(`${colors.yellow}⚠️  Skipping DB sync in production mode (use migrations instead)${colors.reset}`);
    }

    // Test email configuration (non-blocking)
    console.log(`${colors.blue}🔄 Testing email configuration...${colors.reset}`);
    testEmailConfig().then(connected => {
      if (connected) {
        console.log(`${colors.green}✅ Email service ready${colors.reset}`);
      } else {
        console.warn(`${colors.yellow}⚠️  Email service not configured. Email features will not work.${colors.reset}`);
      }
    }).catch(err => {
      console.warn(`${colors.yellow}⚠️  Email service error: ${err.message}${colors.reset}`);
    });

    // Start server
    const server = app.listen(PORT, () => {
      console.log('\n' + '═'.repeat(70));
      console.log(`${colors.green}✅ SERVER STARTED SUCCESSFULLY${colors.reset}`);
      console.log('═'.repeat(70));
      console.log(`${colors.blue}📍 Environment:${colors.reset} ${NODE_ENV}`);
      console.log(`${colors.blue}🌐 Server URL:${colors.reset} http://localhost:${PORT}`);
      console.log(`${colors.blue}🏥 Health Check:${colors.reset} http://localhost:${PORT}/health`);
      console.log(`${colors.blue}📊 Detailed Health:${colors.reset} http://localhost:${PORT}/health/detailed`);
      console.log(`${colors.blue}📊 Database:${colors.reset} ${process.env.DB_DIALECT || 'sqlite'}`);
      console.log(`${colors.blue}🔐 CORS:${colors.reset} ${process.env.CORS_ORIGINS || 'All origins'}`);
      console.log('═'.repeat(70));
      console.log(`${colors.green}🎉 System ready for requests!${colors.reset}\n`);
    });

    // Handle server errors
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`${colors.red}❌ Port ${PORT} is already in use${colors.reset}`);
        process.exit(1);
      } else {
        throw err;
      }
    });

  } catch (error) {
    console.error(`${colors.red}❌ Error starting server:${colors.reset}`, error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown handler
 */
const gracefulShutdown = async (signal) => {
  console.log(`\n${colors.yellow}🛑 Received ${signal} - shutting down gracefully...${colors.reset}`);
  
  try {
    // Close database connection
    console.log(`${colors.blue}🔄 Closing database connection...${colors.reset}`);
    await sequelize.close();
    console.log(`${colors.green}✅ Database connection closed${colors.reset}`);
    
    console.log(`${colors.green}✅ Server shutdown complete${colors.reset}\n`);
    process.exit(0);
  } catch (error) {
    console.error(`${colors.red}❌ Error during shutdown:${colors.reset}`, error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error(`${colors.red}❌ Unhandled Rejection at:${colors.reset}`, promise);
  console.error(`${colors.red}Reason:${colors.reset}`, reason);
  gracefulShutdown('UNHANDLED_REJECTION');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error(`${colors.red}❌ Uncaught Exception:${colors.reset}`, error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Start the server
startServer();
// Note: server is started once above. Duplicate handlers/start calls removed.






