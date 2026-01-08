/**
 * System Integration Tests
 * Verifies that all services are properly interconnected
 */

const axios = require('axios');
const logger = require('../utils/logger');

const BASE_URL = process.env.SYSTEM_BASE_URL || 'http://localhost:3000';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

class IntegrationTester {
  constructor() {
    this.results = [];
  }

  /**
   * Test system entry point is running
   */
  async testSystemEntryPoint() {
    try {
      const response = await axios.get(`${BASE_URL}/health`, { timeout: 5000 });
      logger.info('✓ System Entry Point is accessible');
      return { name: 'System Entry Point', status: 'pass', details: response.data };
    } catch (error) {
      logger.error('✗ System Entry Point is not accessible: ' + error.message);
      return { name: 'System Entry Point', status: 'fail', error: error.message };
    }
  }

  /**
   * Test backend API connectivity
   */
  async testBackendAPI() {
    try {
      const response = await axios.get(`${BACKEND_URL}/health`, { timeout: 5000 });
      logger.info('✓ Backend API is accessible');
      return { name: 'Backend API', status: 'pass', details: response.data };
    } catch (error) {
      logger.error('✗ Backend API is not accessible: ' + error.message);
      return { name: 'Backend API', status: 'fail', error: error.message };
    }
  }

  /**
   * Test AI service connectivity
   */
  async testAIService() {
    try {
      const response = await axios.get(`${AI_SERVICE_URL}/health`, { timeout: 5000 });
      logger.info('✓ AI Service is accessible');
      return { name: 'AI Service', status: 'pass', details: response.data };
    } catch (error) {
      logger.error('✗ AI Service is not accessible: ' + error.message);
      return { name: 'AI Service', status: 'fail', error: error.message };
    }
  }

  /**
   * Test proxy routing through system entry point
   */
  async testProxyRouting() {
    try {
      // Test /api/* proxy
      const apiResponse = await axios.get(`${BASE_URL}/api/health`, { timeout: 5000 });
      logger.info('✓ API proxy routing works');
      
      // Test /ai/* proxy
      const aiResponse = await axios.get(`${BASE_URL}/ai/health`, { timeout: 5000 });
      logger.info('✓ AI proxy routing works');
      
      return { 
        name: 'Proxy Routing', 
        status: 'pass', 
        details: { api_proxy: 'working', ai_proxy: 'working' } 
      };
    } catch (error) {
      logger.error('✗ Proxy routing failed: ' + error.message);
      return { name: 'Proxy Routing', status: 'fail', error: error.message };
    }
  }

  /**
   * Test authentication endpoints
   */
  async testAuthEndpoints() {
    try {
      // This should fail but the endpoint should be reachable
      const response = await axios.post(
        `${BASE_URL}/api/auth/login`,
        { email: 'test@example.com', password: 'test' },
        { timeout: 5000 }
      ).catch(err => err.response);
      
      if (response) {
        logger.info('✓ Auth endpoints are accessible');
        return { name: 'Auth Endpoints', status: 'pass' };
      }
    } catch (error) {
      logger.error('✗ Auth endpoints not accessible: ' + error.message);
      return { name: 'Auth Endpoints', status: 'fail', error: error.message };
    }
  }

  /**
   * Test complaint endpoints
   */
  async testComplaintEndpoints() {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/complaints`,
        { timeout: 5000 }
      ).catch(err => err.response);
      
      // 401 (unauthorized) is acceptable - means endpoint is accessible
      if (response && response.status <= 500) {
        logger.info('✓ Complaint endpoints are accessible');
        return { name: 'Complaint Endpoints', status: 'pass' };
      }
    } catch (error) {
      logger.error('✗ Complaint endpoints not accessible: ' + error.message);
      return { name: 'Complaint Endpoints', status: 'fail', error: error.message };
    }
  }

  /**
   * Test health monitoring
   */
  async testHealthMonitoring() {
    try {
      const response = await axios.get(`${BASE_URL}/api/health/dashboard`, { timeout: 5000 });
      logger.info('✓ Health monitoring is operational');
      return { name: 'Health Monitoring', status: 'pass', details: response.data };
    } catch (error) {
      logger.error('✗ Health monitoring failed: ' + error.message);
      return { name: 'Health Monitoring', status: 'fail', error: error.message };
    }
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info('RUNNING INTEGRATION TESTS');
    logger.info('═══════════════════════════════════════════════════════════');

    const tests = [
      this.testSystemEntryPoint(),
      this.testBackendAPI(),
      this.testAIService(),
      this.testProxyRouting(),
      this.testAuthEndpoints(),
      this.testComplaintEndpoints(),
      this.testHealthMonitoring()
    ];

    const results = await Promise.all(tests);
    this.results = results;

    // Print summary
    logger.info('\n═══════════════════════════════════════════════════════════');
    logger.info('TEST RESULTS SUMMARY');
    logger.info('═══════════════════════════════════════════════════════════');

    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;

    results.forEach(result => {
      const symbol = result.status === 'pass' ? '✓' : '✗';
      console.log(`${symbol} ${result.name}: ${result.status.toUpperCase()}`);
    });

    logger.info(`\nTotal: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
    logger.info('═══════════════════════════════════════════════════════════');

    return {
      total: results.length,
      passed,
      failed,
      results
    };
  }

  /**
   * Get results as JSON
   */
  getResults() {
    return {
      timestamp: new Date().toISOString(),
      summary: {
        total: this.results.length,
        passed: this.results.filter(r => r.status === 'pass').length,
        failed: this.results.filter(r => r.status === 'fail').length
      },
      tests: this.results
    };
  }
}

module.exports = IntegrationTester;
