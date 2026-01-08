/**
 * Service Integration Middleware
 * Adds AI service capabilities to request/response cycle
 */

const aiIntegration = require('../services/ai-integration.service');
const logger = require('../utils/logger');

/**
 * Middleware to attach AI integration service to request
 */
const attachAIService = (req, res, next) => {
  req.ai = aiIntegration;
  next();
};

/**
 * Middleware for request/response logging with service metadata
 */
const logRequests = (req, res, next) => {
  const start = Date.now();

  // Capture response
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;

    // Log the request
    logger.logRequest(
      req.method,
      req.path,
      statusCode,
      duration
    );

    // Restore original send
    res.send = originalSend;
    return res.send(data);
  };

  next();
};

/**
 * Middleware to add AI analysis to complaint creation
 */
const enrichComplaintWithAI = async (req, res, next) => {
  // Only apply to complaint creation endpoints
  if (req.path === '/api/complaints' && req.method === 'POST') {
    try {
      const { title, description, category } = req.body;

      // Analyze with AI
      const aiAnalysis = await aiIntegration.processComplaint({
        title,
        description,
        category
      });

      // Attach AI analysis to request for use in controller
      req.aiAnalysis = aiAnalysis;
      logger.info('Complaint enriched with AI analysis');
    } catch (error) {
      logger.warn(`Failed to enrich complaint with AI: ${error.message}`);
      // Don't fail the request if AI is unavailable
    }
  }

  next();
};

/**
 * Middleware for health check aggregation
 */
const healthCheckMiddleware = async (req, res, next) => {
  if (req.path === '/health' || req.path === '/health/detailed') {
    // Add AI service health to response locals
    try {
      const aiHealth = await aiIntegration.getHealth();
      res.locals.aiServiceHealth = aiHealth;
    } catch (error) {
      logger.warn('Could not get AI service health');
      res.locals.aiServiceHealth = {
        success: false,
        status: 'unavailable'
      };
    }
  }

  next();
};

/**
 * Error handler for AI service failures
 */
const handleAIServiceErrors = (err, req, res, next) => {
  if (err.message && err.message.includes('AI service')) {
    logger.error(`AI Service Error: ${err.message}`);
    return res.status(503).json({
      success: false,
      message: 'AI Service temporarily unavailable',
      error: err.message
    });
  }

  next(err);
};

/**
 * Middleware to track service availability
 */
const trackServiceAvailability = async (req, res, next) => {
  // Check AI service health asynchronously
  aiIntegration.getHealth()
    .then(result => {
      res.locals.aiServiceAvailable = result.success;
    })
    .catch(() => {
      res.locals.aiServiceAvailable = false;
    });

  next();
};

module.exports = {
  attachAIService,
  logRequests,
  enrichComplaintWithAI,
  healthCheckMiddleware,
  handleAIServiceErrors,
  trackServiceAvailability
};
