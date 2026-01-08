/**
 * System Health Monitoring Service
 * Provides real-time health status of all services
 */

const aiIntegration = require('./ai-integration.service');
const logger = require('../utils/logger');
const { testConnection } = require('../config/db');
const axios = require('axios');

class HealthMonitoringService {
  constructor() {
    this.lastHealthCheck = null;
    this.healthHistory = [];
    this.maxHistorySize = 100;
  }

  /**
   * Check backend API health
   */
  async checkBackendHealth() {
    try {
      const startTime = Date.now();
      const response = await axios.get('http://localhost:5000/health', {
        timeout: 5000
      });
      
      return {
        service: 'backend-api',
        status: response.status === 200 ? 'healthy' : 'degraded',
        responseTime: Date.now() - startTime,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      return {
        service: 'backend-api',
        status: 'unhealthy',
        error: error.message,
        lastCheck: new Date().toISOString()
      };
    }
  }

  /**
   * Check AI service health
   */
  async checkAIServiceHealth() {
    try {
      const result = await aiIntegration.getHealth();
      return {
        service: 'ai-service',
        status: result.success ? 'healthy' : 'unhealthy',
        data: result.data,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      return {
        service: 'ai-service',
        status: 'unhealthy',
        error: error.message,
        lastCheck: new Date().toISOString()
      };
    }
  }

  /**
   * Check database health
   */
  async checkDatabaseHealth() {
    try {
      const startTime = Date.now();
      await testConnection();
      
      return {
        service: 'database',
        status: 'healthy',
        responseTime: Date.now() - startTime,
        lastCheck: new Date().toISOString()
      };
    } catch (error) {
      return {
        service: 'database',
        status: 'unhealthy',
        error: error.message,
        lastCheck: new Date().toISOString()
      };
    }
  }

  /**
   * Get comprehensive system health
   */
  async getSystemHealth() {
    try {
      const startTime = Date.now();

      // Check all services in parallel
      const [backendHealth, aiHealth, dbHealth] = await Promise.all([
        this.checkBackendHealth(),
        this.checkAIServiceHealth(),
        this.checkDatabaseHealth()
      ]);

      const services = {
        'backend-api': backendHealth,
        'ai-service': aiHealth,
        'database': dbHealth
      };

      // Determine overall status
      const statuses = Object.values(services).map(s => s.status);
      let overallStatus = 'healthy';
      
      if (statuses.includes('unhealthy')) {
        overallStatus = 'critical';
      } else if (statuses.includes('degraded')) {
        overallStatus = 'degraded';
      }

      const healthReport = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        checkDuration: Date.now() - startTime,
        services,
        summary: {
          healthy: statuses.filter(s => s === 'healthy').length,
          degraded: statuses.filter(s => s === 'degraded').length,
          unhealthy: statuses.filter(s => s === 'unhealthy').length
        }
      };

      // Store in history
      this.addToHistory(healthReport);
      this.lastHealthCheck = healthReport;

      return healthReport;
    } catch (error) {
      logger.error(`Error checking system health: ${error.message}`);
      return {
        status: 'critical',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Add health check to history
   */
  addToHistory(healthReport) {
    this.healthHistory.push(healthReport);
    
    // Keep only recent history
    if (this.healthHistory.length > this.maxHistorySize) {
      this.healthHistory = this.healthHistory.slice(-this.maxHistorySize);
    }
  }

  /**
   * Get health check history
   */
  getHistory(limit = 10) {
    return this.healthHistory.slice(-limit);
  }

  /**
   * Get uptime percentage
   */
  getUptimePercentage(hours = 24) {
    if (this.healthHistory.length === 0) return 100;

    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
    const relevantChecks = this.healthHistory.filter(h => {
      return new Date(h.timestamp).getTime() > cutoffTime;
    });

    if (relevantChecks.length === 0) return 100;

    const healthyChecks = relevantChecks.filter(h => h.status === 'healthy').length;
    return Math.round((healthyChecks / relevantChecks.length) * 100);
  }

  /**
   * Get service uptime percentage
   */
  getServiceUptimePercentage(serviceName, hours = 24) {
    if (this.healthHistory.length === 0) return 100;

    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
    const relevantChecks = this.healthHistory.filter(h => {
      const checkTime = new Date(h.timestamp).getTime();
      return checkTime > cutoffTime && h.services && h.services[serviceName];
    });

    if (relevantChecks.length === 0) return 100;

    const healthyChecks = relevantChecks.filter(h => {
      return h.services[serviceName].status === 'healthy';
    }).length;

    return Math.round((healthyChecks / relevantChecks.length) * 100);
  }

  /**
   * Get detailed status for monitoring dashboard
   */
  async getDetailedStatus() {
    const health = await this.getSystemHealth();
    
    return {
      ...health,
      uptime: {
        overall_percentage_24h: this.getUptimePercentage(24),
        overall_percentage_7d: this.getUptimePercentage(24 * 7),
        services: {
          'backend-api': {
            uptime_24h: this.getServiceUptimePercentage('backend-api', 24),
            uptime_7d: this.getServiceUptimePercentage('backend-api', 24 * 7)
          },
          'ai-service': {
            uptime_24h: this.getServiceUptimePercentage('ai-service', 24),
            uptime_7d: this.getServiceUptimePercentage('ai-service', 24 * 7)
          },
          'database': {
            uptime_24h: this.getServiceUptimePercentage('database', 24),
            uptime_7d: this.getServiceUptimePercentage('database', 24 * 7)
          }
        }
      },
      lastCheck: this.lastHealthCheck,
      history: this.getHistory(20)
    };
  }

  /**
   * Start continuous health monitoring
   */
  startMonitoring(intervalMs = 30000) {
    logger.info(`Starting health monitoring with ${intervalMs}ms interval`);
    
    this.monitoringInterval = setInterval(async () => {
      try {
        const health = await this.getSystemHealth();
        
        if (health.status === 'critical') {
          logger.error(`CRITICAL: System health is critical! ${JSON.stringify(health.summary)}`);
        } else if (health.status === 'degraded') {
          logger.warn(`WARNING: System health is degraded! ${JSON.stringify(health.summary)}`);
        }
      } catch (error) {
        logger.error(`Error during health monitoring: ${error.message}`);
      }
    }, intervalMs);
  }

  /**
   * Stop continuous health monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      logger.info('Health monitoring stopped');
    }
  }
}

module.exports = new HealthMonitoringService();
