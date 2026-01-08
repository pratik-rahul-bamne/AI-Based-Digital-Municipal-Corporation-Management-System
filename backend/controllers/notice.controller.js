/**
 * Notice Controller
 * Handles notice creation, publishing, and retrieval
 */

const Notice = require('../models/Notice');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');

/**
 * Create new notice (Admin only)
 */
exports.createNotice = async (req, res) => {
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
      title,
      description,
      category,
      priority,
      targetAudience,
      targetWard,
      expiryDate
    } = req.body;

    // Handle file upload if present
    const fileUrl = req.file ? `/uploads/notices/${req.file.filename}` : null;

    const notice = await Notice.create({
      title,
      description,
      category: category || 'general',
      priority: priority || 'normal',
      targetAudience: targetAudience || 'all',
      targetWard: targetWard || null,
      fileUrl,
      publishDate: new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Notice created successfully',
      data: { notice }
    });
  } catch (error) {
    console.error('Create notice error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all active notices (Public/Citizen)
 */
exports.getActiveNotices = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {
      isActive: true,
      publishDate: { [Op.lte]: new Date() }
    };

    // Check expiry date
    whereClause[Op.or] = [
      { expiryDate: null },
      { expiryDate: { [Op.gte]: new Date() } }
    ];

    if (category) whereClause.category = category;

    const { count, rows } = await Notice.findAndCountAll({
      where: whereClause,
      order: [
        ['priority', 'DESC'],
        ['publishDate', 'DESC']
      ],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Increment views for each notice
    rows.forEach(notice => {
      notice.increment('views');
    });

    res.status(200).json({
      success: true,
      data: {
        notices: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get active notices error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get single notice by ID
 */
exports.getNoticeById = async (req, res) => {
  try {
    const { id } = req.params;

    const notice = await Notice.findByPk(id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    // Increment views
    notice.increment('views');

    res.status(200).json({
      success: true,
      data: { notice }
    });
  } catch (error) {
    console.error('Get notice error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all notices (Admin only)
 */
exports.getAllNotices = async (req, res) => {
  try {
    const { isActive, category, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (isActive !== undefined) whereClause.isActive = isActive === 'true';
    if (category) whereClause.category = category;

    const { count, rows } = await Notice.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        notices: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all notices error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update notice (Admin only)
 */
exports.updateNotice = async (req, res) => {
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
    const {
      title,
      description,
      category,
      priority,
      targetAudience,
      targetWard,
      expiryDate,
      isActive
    } = req.body;

    const notice = await Notice.findByPk(id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    // Update fields
    if (title) notice.title = title;
    if (description) notice.description = description;
    if (category) notice.category = category;
    if (priority) notice.priority = priority;
    if (targetAudience) notice.targetAudience = targetAudience;
    if (targetWard !== undefined) notice.targetWard = targetWard;
    if (expiryDate) notice.expiryDate = new Date(expiryDate);
    if (isActive !== undefined) notice.isActive = isActive;

    // Handle file upload if present
    if (req.file) {
      notice.fileUrl = `/uploads/notices/${req.file.filename}`;
    }

    await notice.save();

    res.status(200).json({
      success: true,
      message: 'Notice updated successfully',
      data: { notice }
    });
  } catch (error) {
    console.error('Update notice error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Delete notice (Admin only)
 */
exports.deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;

    const notice = await Notice.findByPk(id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    await notice.destroy();

    res.status(200).json({
      success: true,
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    console.error('Delete notice error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};






