/**
 * Feedback Routes
 */

const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedback.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const {
  feedbackValidation,
  reviewFeedbackValidation
} = require('../utils/validators');

// Public route (can be anonymous)
router.post('/', feedbackValidation, feedbackController.submitFeedback);

// Citizen routes
router.get('/my-feedback', authenticate, feedbackController.getMyFeedback);

// Admin routes
router.get('/', authenticate, requireRole('admin'), feedbackController.getAllFeedback);
router.get('/stats/overview', authenticate, requireRole('admin'), feedbackController.getFeedbackStats);
router.put('/:id/review', authenticate, requireRole('admin'), reviewFeedbackValidation, feedbackController.reviewFeedback);

module.exports = router;






