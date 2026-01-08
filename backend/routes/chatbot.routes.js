/**
 * Chatbot Routes
 */

const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbot.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const {
  chatbotLogValidation,
  updateChatbotLogFeedbackValidation
} = require('../utils/validators');

// Public route (can be anonymous)
router.post('/log', chatbotLogValidation, chatbotController.logInteraction);
router.get('/conversation/:sessionId', chatbotController.getConversationHistory);

// Citizen routes
router.get('/my-logs', authenticate, chatbotController.getMyChatbotLogs);
router.put('/log/:id/feedback', authenticate, updateChatbotLogFeedbackValidation, chatbotController.updateLogFeedback);

// Admin routes
router.get('/logs', authenticate, requireRole('admin'), chatbotController.getAllChatbotLogs);
router.get('/stats/overview', authenticate, requireRole('admin'), chatbotController.getChatbotStats);

module.exports = router;






