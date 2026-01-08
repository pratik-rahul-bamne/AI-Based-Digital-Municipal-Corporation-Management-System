/**
 * Health Check Controller
 * Provides comprehensive system health monitoring endpoints
 */

const healthMonitoring = require('../services/health-monitoring.service');
const logger = require('../utils/logger');

/**
 * GET /api/health
 * Quick health check
 */
exports.quickHealthCheck = async (req, res) => {
  try {
    const health = await healthMonitoring.getSystemHealth();
    const statusCode = health.status === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json({
      success: health.status === 'healthy',
      status: health.status,
      timestamp: health.timestamp,
      services: Object.keys(health.services).map(key => ({
        name: key,
        status: health.services[key].status
      }))
    });
  } catch (error) {
    logger.logError(error, 'quickHealthCheck');
    res.status(503).json({
      success: false,
      status: 'critical',
      error: error.message
    });
  }
};

/**
 * GET /api/health/detailed
 * Detailed health check with response times
 */
exports.detailedHealthCheck = async (req, res) => {
  try {
    const health = await healthMonitoring.getSystemHealth();
    const statusCode = health.status === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json({
      success: health.status === 'healthy',
      ...health
    });
  } catch (error) {
    logger.logError(error, 'detailedHealthCheck');
    res.status(503).json({
      success: false,
      status: 'critical',
      error: error.message
    });
  }
};

/**
 * GET /api/health/dashboard
 * Dashboard view with uptime statistics
 */
exports.healthDashboard = async (req, res) => {
  try {
    const detailedStatus = await healthMonitoring.getDetailedStatus();
    
    res.status(200).json({
      success: true,
      data: detailedStatus
    });
  } catch (error) {
    logger.logError(error, 'healthDashboard');
    res.status(503).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/health/services/:serviceName
 * Health check for specific service
 */
exports.serviceHealthCheck = async (req, res) => {
  try {
    const { serviceName } = req.params;
    const validServices = ['backend-api', 'ai-service', 'database'];
    
    if (!validServices.includes(serviceName)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid service name'
      });
    }

    const health = await healthMonitoring.getSystemHealth();
    const serviceHealth = health.services[serviceName];
    
    if (!serviceHealth) {
      return res.status(404).json({
        success: false,
        error: 'Service not found'
      });
    }

    const statusCode = serviceHealth.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json({
      success: serviceHealth.status === 'healthy',
      service: serviceName,
      ...serviceHealth
    });
  } catch (error) {
    logger.logError(error, 'serviceHealthCheck');
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/health/history
 * Get health check history
 */
exports.healthHistory = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const history = healthMonitoring.getHistory(limit);
    
    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    logger.logError(error, 'healthHistory');
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/health/uptime
 * Get system uptime statistics
 */
exports.uptimeStatistics = async (req, res) => {
  try {
    const uptime24h = healthMonitoring.getUptimePercentage(24);
    const uptime7d = healthMonitoring.getUptimePercentage(24 * 7);
    
    const services = {
      'backend-api': {
        uptime_24h: healthMonitoring.getServiceUptimePercentage('backend-api', 24),
        uptime_7d: healthMonitoring.getServiceUptimePercentage('backend-api', 24 * 7)
      },
      'ai-service': {
        uptime_24h: healthMonitoring.getServiceUptimePercentage('ai-service', 24),
        uptime_7d: healthMonitoring.getServiceUptimePercentage('ai-service', 24 * 7)
      },
      'database': {
        uptime_24h: healthMonitoring.getServiceUptimePercentage('database', 24),
        uptime_7d: healthMonitoring.getServiceUptimePercentage('database', 24 * 7)
      }
    };
    
    res.status(200).json({
      success: true,
      overall: {
        uptime_24h: uptime24h,
        uptime_7d: uptime7d
      },
      services
    });
  } catch (error) {
    logger.logError(error, 'uptimeStatistics');
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
