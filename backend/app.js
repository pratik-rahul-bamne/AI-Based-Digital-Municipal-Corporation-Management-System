/**
 * Express Application Setup
 * Main application configuration and middleware
 * Production-ready with health checks and error handling
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth.routes');
const complaintRoutes = require('./routes/complaint.routes');
const noticeRoutes = require('./routes/notice.routes');
const certificateRoutes = require('./routes/certificate.routes');
const feedbackRoutes = require('./routes/feedback.routes');
const chatbotRoutes = require('./routes/chatbot.routes');
const healthRoutes = require('./routes/health.routes');

// Import database
const { sequelize, testConnection } = require('./config/db');

// Import health monitoring
const healthMonitoring = require('./services/health-monitoring.service');// Import error handlers and middleware
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const {
  attachAIService,
  logRequests,
  enrichComplaintWithAI,
  healthCheckMiddleware,
  handleAIServiceErrors,
  trackServiceAvailability
} = require('./middleware/service-integration.middleware');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration - Allow specified origins in production
const corsOptions = {
  origin: function(origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5000',
      'http://localhost:8000',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5000',
      'http://127.0.0.1:8000',
      'file://'  // For Electron/file:// based apps
    ];
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
};
app.use(cors(corsOptions));

// Rate limiting - Enable in production
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => process.env.NODE_ENV === 'development' // Skip in development
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Trust proxy (for accurate IP addresses behind reverse proxy)
app.set('trust proxy', 1);

// Service integration middleware - Must be early
app.use(attachAIService);
app.use(logRequests);
app.use(healthCheckMiddleware);
app.use(trackServiceAvailability);
app.use(enrichComplaintWithAI);

// Create upload directories if they don't exist
const fs = require('fs');
const uploadDirs = [
  'uploads',
  'uploads/notices',
  'uploads/certificates',
  'uploads/certificates/issued',
  'logs'
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/**
 * COMPREHENSIVE HEALTH CHECK ENDPOINT
 * Returns status of all critical services
 */
app.get('/health', async (req, res) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      services: {
        api: { status: 'operational', message: 'Express API running' },
        database: { status: 'unknown', message: 'Not tested' },
        ai_service: { status: 'unknown', message: 'Not tested' }
      },
      version: '1.0.0'
    };

    // Test database connection
    try {
      await testConnection();
      healthStatus.services.database = {
        status: 'operational',
        message: 'Database connection successful'
      };
    } catch (dbError) {
      healthStatus.services.database = {
        status: 'degraded',
        message: `Database error: ${dbError.message}`
      };
      healthStatus.status = 'degraded';
    }

    // Test AI service connection
    try {
      const aiHealthUrl = (process.env.AI_SERVICE_URL || 'http://localhost:8000') + '/api/health';
      const aiResponse = await axios.get(aiHealthUrl, { timeout: 5000 });
      if (aiResponse.status === 200) {
        healthStatus.services.ai_service = {
          status: 'operational',
          message: 'AI Service operational'
        };
      }
    } catch (aiError) {
      healthStatus.services.ai_service = {
        status: 'degraded',
        message: `AI Service unreachable: ${aiError.message}`
      };
      healthStatus.status = 'degraded';
    }

    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

/**
 * DETAILED HEALTH CHECK - For monitoring dashboards
 */
app.get('/health/detailed', async (req, res) => {
  try {
    const startTime = Date.now();
    
    const detailedHealth = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      response_time_ms: 0,
      uptime_seconds: Math.floor(process.uptime()),
      services: {
        express: {
          status: 'operational',
          response_time_ms: 0
        },
        database: {
          status: 'unknown',
          response_time_ms: 0,
          details: {}
        },
        ai_service: {
          status: 'unknown',
          response_time_ms: 0,
          details: {}
        }
      },
      system: {
        memory_usage_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        cpu_usage: process.cpuUsage(),
        node_version: process.version
      }
    };

    // Test database with timing
    const dbStartTime = Date.now();
    try {
      await testConnection();
      detailedHealth.services.database = {
        status: 'operational',
        response_time_ms: Date.now() - dbStartTime,
        details: {
          dialect: process.env.DB_DIALECT || 'sqlite'
        }
      };
    } catch (dbError) {
      detailedHealth.services.database = {
        status: 'degraded',
        response_time_ms: Date.now() - dbStartTime,
        error: dbError.message
      };
      detailedHealth.status = 'degraded';
    }

    // Test AI service with timing
    const aiStartTime = Date.now();
    try {
      const aiUrl = (process.env.AI_SERVICE_URL || 'http://localhost:8000') + '/api/health';
      const aiResponse = await axios.get(aiUrl, { timeout: 5000 });
      detailedHealth.services.ai_service = {
        status: aiResponse.status === 200 ? 'operational' : 'degraded',
        response_time_ms: Date.now() - aiStartTime,
        details: aiResponse.data || {}
      };
    } catch (aiError) {
      detailedHealth.services.ai_service = {
        status: 'degraded',
        response_time_ms: Date.now() - aiStartTime,
        error: aiError.message
      };
      detailedHealth.status = 'degraded';
    }

    detailedHealth.response_time_ms = Date.now() - startTime;

    const statusCode = detailedHealth.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(detailedHealth);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

/**
 * ROOT ENDPOINT - API Information
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'Smart Municipal Service Management System',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    message: 'Backend API is running',
    documentation: '/api/docs',
    endpoints: {
      health: '/health',
      health_detailed: '/health/detailed',
      auth: '/api/auth',
      complaints: '/api/complaints',
      notices: '/api/notices',
      certificates: '/api/certificates',
      feedback: '/api/feedback',
      chatbot: '/api/chatbot',
      health: '/api/health'
    },
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/health', healthRoutes);

// Start health monitoring on startup
const startHealthMonitoring = () => {
  const interval = parseInt(process.env.HEALTH_CHECK_INTERVAL || '30000');
  healthMonitoring.startMonitoring(interval);
};

module.exports = { app, startHealthMonitoring };

// 404 handler
app.use(notFoundHandler);

// Service integration error handler (before global error handler)
app.use(handleAIServiceErrors);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;






