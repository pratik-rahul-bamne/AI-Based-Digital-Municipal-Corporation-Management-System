/**
 * Health Check Routes
 * Comprehensive system health monitoring endpoints
 */

const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');

/**
 * Public health checks (no auth required)
 */
router.get('/', healthController.quickHealthCheck);
router.get('/detailed', healthController.detailedHealthCheck);
router.get('/dashboard', healthController.healthDashboard);
router.get('/history', healthController.healthHistory);
router.get('/uptime', healthController.uptimeStatistics);
router.get('/services/:serviceName', healthController.serviceHealthCheck);

module.exports = router;
