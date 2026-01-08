/**
 * Feedback Controller
 * Handles feedback submission and retrieval
 */

const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { fn, col } = require('sequelize');

/**
 * Submit feedback (Citizen or Anonymous)
 */
exports.submitFeedback = async (req, res) => {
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
      rating,
      comment,
      category,
      serviceType,
      isAnonymous,
      citizenName,
      citizenEmail,
      citizenMobile
    } = req.body;

    // If user is logged in, use their info; otherwise use provided info
    const userId = req.user ? req.user.id : null;
    const anonymous = isAnonymous || !userId;

    const feedback = await Feedback.create({
      userId: anonymous ? null : userId,
      rating,
      comment: comment || null,
      category: category || 'general',
      serviceType: serviceType || null,
      isAnonymous: anonymous,
      citizenName: anonymous ? (citizenName || null) : null,
      citizenEmail: anonymous ? (citizenEmail || null) : null,
      citizenMobile: anonymous ? (citizenMobile || null) : null
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { feedback }
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get my feedback (Citizen)
 */
exports.getMyFeedback = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Feedback.findAndCountAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        feedback: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all feedback (Admin only)
 */
exports.getAllFeedback = async (req, res) => {
  try {
    const { rating, category, isReviewed, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (rating) whereClause.rating = parseInt(rating);
    if (category) whereClause.category = category;
    if (isReviewed !== undefined) whereClause.isReviewed = isReviewed === 'true';

    const { count, rows } = await Feedback.findAndCountAll({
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
        feedback: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get feedback statistics (Admin only)
 */
exports.getFeedbackStats = async (req, res) => {
  try {
    const totalFeedback = await Feedback.count();
    const averageRating = await Feedback.findAll({
      attributes: [
        [fn('AVG', col('rating')), 'avgRating']
      ]
    });

    const ratingDistribution = await Feedback.findAll({
      attributes: [
        'rating',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['rating'],
      order: [['rating', 'DESC']]
    });

    const categoryStats = await Feedback.findAll({
      attributes: [
        'category',
        [fn('COUNT', col('id')), 'count'],
        [fn('AVG', col('rating')), 'avgRating']
      ],
      group: ['category']
    });

    const reviewedCount = await Feedback.count({ where: { isReviewed: true } });
    const unreviewedCount = await Feedback.count({ where: { isReviewed: false } });

    res.status(200).json({
      success: true,
      data: {
        total: totalFeedback,
        averageRating: averageRating[0]?.dataValues?.avgRating || 0,
        ratingDistribution,
        categoryStats,
        reviewed: reviewedCount,
        unreviewed: unreviewedCount
      }
    });
  } catch (error) {
    console.error('Get feedback stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Review feedback and add admin response (Admin only)
 */
exports.reviewFeedback = async (req, res) => {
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
    const { adminResponse } = req.body;

    const feedback = await Feedback.findByPk(id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    feedback.isReviewed = true;
    if (adminResponse) feedback.adminResponse = adminResponse;

    await feedback.save();

    res.status(200).json({
      success: true,
      message: 'Feedback reviewed successfully',
      data: { feedback }
    });
  } catch (error) {
    console.error('Review feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

