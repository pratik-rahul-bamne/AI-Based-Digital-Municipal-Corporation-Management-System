/**
 * Chatbot Controller
 * Handles AI chatbot log storage and retrieval with AI service integration
 */

const ChatbotLog = require('../models/ChatbotLog');
const User = require('../models/User');
const aiIntegration = require('../services/ai-integration.service');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');
const { Op, fn, col } = require('sequelize');

// Simple UUID generator (fallback if uuid package not available)
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Process message with AI service
 */
exports.processMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { message, sessionId } = req.body;
    const userId = req.user ? req.user.id : null;

    // Call AI service for chatbot response
    const aiResult = await aiIntegration.chat(message, sessionId, userId);

    if (!aiResult.success) {
      logger.warn(`AI chatbot failed: ${aiResult.error}`);
      return res.status(503).json({
        success: false,
        message: 'AI service unavailable',
        error: aiResult.error
      });
    }

    // Log the interaction
    const chatLog = await ChatbotLog.create({
      session_id: sessionId || generateUUID(),
      user_id: userId,
      question: message,
      answer: aiResult.data?.response || 'Unable to process',
      category: aiResult.data?.category || 'general',
      intent: aiResult.data?.intent || 'unknown',
      confidence: aiResult.data?.confidence || 0,
      sentiment: aiResult.data?.sentiment || null,
      is_helpful: null,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    logger.info(`Chatbot interaction logged: ${chatLog.id}`);

    return res.status(200).json({
      success: true,
      message: 'Message processed',
      data: {
        session_id: chatLog.session_id,
        response: chatLog.answer,
        category: chatLog.category,
        confidence: chatLog.confidence,
        sentiment: chatLog.sentiment
      }
    });
  } catch (error) {
    logger.logError(error, 'processMessage');
    return res.status(500).json({
      success: false,
      message: 'Failed to process message',
      error: error.message
    });
  }
};

/**
 * Log chatbot interaction
 */
exports.logInteraction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      sessionId,
      question,
      answer,
      category,
      intent,
      confidence,
      isHelpful,
      userRating
    } = req.body;

    // Get user ID from token if available
    const userId = req.user ? req.user.id : null;

    // Get IP address and user agent
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');

    // Generate session ID if not provided
    const finalSessionId = sessionId || generateUUID();

    const chatbotLog = await ChatbotLog.create({
      userId,
      sessionId: finalSessionId,
      question,
      answer,
      category: category || null,
      intent: intent || null,
      confidence: confidence || null,
      isHelpful: isHelpful !== undefined ? isHelpful : null,
      userRating: userRating || null,
      ipAddress,
      userAgent
    });

    res.status(201).json({
      success: true,
      message: 'Chatbot interaction logged successfully',
      data: {
        log: chatbotLog,
        sessionId: finalSessionId
      }
    });
  } catch (error) {
    console.error('Log chatbot interaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get chatbot conversation history by session ID
 */
exports.getConversationHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await ChatbotLog.findAndCountAll({
      where: { sessionId },
      order: [['createdAt', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        conversation: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get conversation history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get my chatbot logs (Citizen)
 */
exports.getMyChatbotLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await ChatbotLog.findAndCountAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        logs: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get chatbot logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all chatbot logs (Admin only)
 */
exports.getAllChatbotLogs = async (req, res) => {
  try {
    const { category, sessionId, userId, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (category) whereClause.category = category;
    if (sessionId) whereClause.sessionId = sessionId;
    if (userId) whereClause.userId = parseInt(userId);

    const { count, rows } = await ChatbotLog.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
        required: false
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        logs: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all chatbot logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get chatbot statistics (Admin only)
 */
exports.getChatbotStats = async (req, res) => {
  try {
    const totalInteractions = await ChatbotLog.count();
    const totalSessions = await ChatbotLog.findAll({
      attributes: [
        [fn('COUNT', fn('DISTINCT', col('sessionId'))), 'uniqueSessions']
      ]
    });

    const helpfulCount = await ChatbotLog.count({ where: { isHelpful: true } });
    const notHelpfulCount = await ChatbotLog.count({ where: { isHelpful: false } });

    const averageRating = await ChatbotLog.findAll({
      attributes: [
        [fn('AVG', col('userRating')), 'avgRating']
      ],
      where: {
        userRating: { [Op.ne]: null }
      }
    });

    const categoryStats = await ChatbotLog.findAll({
      attributes: [
        'category',
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        category: { [Op.ne]: null }
      },
      group: ['category']
    });

    const intentStats = await ChatbotLog.findAll({
      attributes: [
        'intent',
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        intent: { [Op.ne]: null }
      },
      group: ['intent'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 10
    });

    res.status(200).json({
      success: true,
      data: {
        totalInteractions,
        totalSessions: totalSessions[0]?.dataValues?.uniqueSessions || 0,
        helpful: helpfulCount,
        notHelpful: notHelpfulCount,
        averageRating: averageRating[0]?.dataValues?.avgRating || 0,
        categoryStats,
        topIntents: intentStats
      }
    });
  } catch (error) {
    console.error('Get chatbot stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update chatbot log rating/feedback
 */
exports.updateLogFeedback = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { isHelpful, userRating } = req.body;

    const log = await ChatbotLog.findByPk(id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Chatbot log not found'
      });
    }

    // Check if user owns this log or is admin
    if (log.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (isHelpful !== undefined) log.isHelpful = isHelpful;
    if (userRating !== undefined) log.userRating = userRating;

    await log.save();

    res.status(200).json({
      success: true,
      message: 'Feedback updated successfully',
      data: { log }
    });
  } catch (error) {
    console.error('Update log feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

