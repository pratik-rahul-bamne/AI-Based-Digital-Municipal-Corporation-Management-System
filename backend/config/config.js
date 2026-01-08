/**
 * Configuration Loader
 * Loads and validates environment variables on startup
 */

require('dotenv').config();

const requiredEnvVars = [
  'NODE_ENV',
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'AI_API_BASE_URL'
];

const config = {
  // Node Environment
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: (process.env.NODE_ENV || 'development') === 'development',
  isProduction: (process.env.NODE_ENV || 'development') === 'production',

  // Server
  port: parseInt(process.env.PORT || '5000', 10),
  apiUrl: process.env.API_URL || 'http://localhost:5000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'municipal',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'smart_municipal',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: process.env.DB_DIALECT || 'postgres'
  },

  // JWT
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    resetSecret: process.env.JWT_RESET_SECRET,
    accessExpiry: '15m',
    refreshExpiry: '7d',
    resetExpiry: '1h'
  },

  // AI Service
  aiService: {
    baseUrl: process.env.AI_API_BASE_URL || 'http://localhost:8000/api/prediction'
  },

  // Email (SMTP)
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.SMTP_FROM || 'noreply@municipal.gov.in'
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json'
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10)
  },

  // Session
  session: {
    secret: process.env.SESSION_SECRET || 'change-this-secret'
  }
};

/**
 * Validate required environment variables
 */
function validateConfig() {
  const missing = [];
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing.join(', '));
    console.error('Please check your .env file or environment configuration.');
    if (config.isProduction) {
      process.exit(1);
    }
  }

  // Warn about insecure defaults in production
  if (config.isProduction) {
    if (process.env.JWT_ACCESS_SECRET === 'change-this-secret') {
      console.warn('⚠️  WARNING: Using default JWT_ACCESS_SECRET in production! Change it immediately.');
    }
    if (process.env.SMTP_PASSWORD === 'your-app-specific-password') {
      console.warn('⚠️  WARNING: SMTP password not configured. Email features will not work.');
    }
  }
}

// Validate on load
validateConfig();

module.exports = config;
