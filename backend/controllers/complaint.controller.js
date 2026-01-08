/**
 * Complaint Controller
 * Handles complaint creation, status updates, and tracking with AI integration
 */

const Complaint = require('../models/Complaint');
const User = require('../models/User');
const aiIntegration = require('../services/ai-integration.service');
const logger = require('../utils/logger');
const { sendComplaintStatusEmail } = require('../config/mail');
const { validationResult } = require('express-validator');
const { Op, fn, col } = require('sequelize');
const axios = require('axios');
const { mapRiskToPriority, buildPredictionLogEntry } = require('../utils/prediction_utils');
const { writeLog } = require('../utils/prediction_logger');

// AI prediction service base URL (points to smart-municipal-ai FastAPI)
const AI_API_BASE = process.env.AI_API_BASE_URL || 'http://localhost:8000/api/prediction';

/**
 * Create new complaint (Citizen) with AI analysis
 */
exports.createComplaint = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { category, title, description, ward, location, priority } = req.body;

    // handle uploaded files (multer) - save metadata in attachments
    let attachments = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      attachments = req.files.map(f => ({
        originalname: f.originalname,
        filename: f.filename,
        path: f.path,
        mimetype: f.mimetype,
        size: f.size
      }));
    }

    const complaint = await Complaint.create({
      userId: req.user.id,
      category,
      title,
      description,
      ward,
      location: location || null,
      priority: priority || 'medium',
      attachments
    });

    // Fetch complaint with user details
    const complaintWithUser = await Complaint.findByPk(complaint.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    // Call AI prediction service to enrich complaint with priority & recommendations
    (async () => {
      try {
        const month = new Date().getMonth() + 1;

        // Axios request with timeout and simple retry logic (2 attempts)
        const payload = { ward_id: String(ward), month };
        let resp = null;
        try {
          resp = await axios.post(`${AI_API_BASE}/ward`, payload, { timeout: 5000 });
        } catch (err1) {
          // retry once
          try {
            resp = await axios.post(`${AI_API_BASE}/ward`, payload, { timeout: 8000 });
          } catch (err2) {
            throw err2 || err1;
          }
        }

        const wardPred = (resp && resp.data) ? resp.data : null;

        // Build update fields
        const updateFields = { prediction: wardPred };

        // Use explainable mapping to suggest priority
        if (!priority && wardPred && wardPred.overall_risk) {
          const suggested = mapRiskToPriority(wardPred.overall_risk);
          if (suggested) updateFields.priority = suggested;
        }

        // Persist prediction and suggested priority
        await complaint.update(updateFields);

        // Write human-readable explainability log
        try {
          const logLine = buildPredictionLogEntry({ complaintId: complaint.id, wardId: ward, month, prediction: wardPred, source: 'ai_service' });
          writeLog(logLine);
        } catch (le) {
          console.warn('Prediction logging failed', le && le.message ? le.message : le);
        }

      } catch (err) {
        // Non-blocking: if AI fails, keep complaint creation successful and log the issue
        console.warn('AI prediction enrichment failed:', err && err.message ? err.message : err);
        try {
          const logLine = buildPredictionLogEntry({ complaintId: complaint.id, wardId: ward, month: new Date().getMonth() + 1, prediction: null, source: 'ai_service_error' });
          writeLog(logLine);
        } catch (le) {}
      }
    })();

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      data: { complaint: complaintWithUser }
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all complaints for logged-in citizen
 */
exports.getMyComplaints = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { userId: req.user.id };
    if (status) whereClause.status = status;
    if (category) whereClause.category = category;

    const { count, rows } = await Complaint.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        complaints: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get single complaint by ID
 */
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Check if user owns this complaint or is admin
    if (complaint.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: { complaint }
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all complaints (Admin only)
 */
exports.getAllComplaints = async (req, res) => {
  try {
    const { status, category, ward, priority, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (category) whereClause.category = category;
    if (ward) whereClause.ward = ward;
    if (priority) whereClause.priority = priority;

    const { count, rows } = await Complaint.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      data: {
        complaints: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update complaint status (Admin only)
 */
exports.updateComplaintStatus = async (req, res) => {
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
    const { status, adminNotes, priority } = req.body;

    const complaint = await Complaint.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Update status
    complaint.status = status;
    if (adminNotes) complaint.adminNotes = adminNotes;
    if (priority) complaint.priority = priority;
    
    if (status === 'resolved') {
      complaint.resolvedDate = new Date();
    }

    await complaint.save();

    // Send email notification to citizen
    if (complaint.user && complaint.user.email) {
      await sendComplaintStatusEmail(complaint.user.email, {
        id: complaint.id,
        category: complaint.category,
        status: complaint.status,
        date: complaint.updatedAt
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: { complaint }
    });
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get complaint statistics (Admin only)
 */
exports.getComplaintStats = async (req, res) => {
  try {
    const totalComplaints = await Complaint.count();
    const pendingComplaints = await Complaint.count({ where: { status: 'pending' } });
    const inProgressComplaints = await Complaint.count({ where: { status: 'in_progress' } });
    const resolvedComplaints = await Complaint.count({ where: { status: 'resolved' } });
    const rejectedComplaints = await Complaint.count({ where: { status: 'rejected' } });

    // Category-wise statistics
    const categoryStats = await Complaint.findAll({
      attributes: [
        'category',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['category']
    });

    // Ward-wise statistics
    const wardStats = await Complaint.findAll({
      attributes: [
        'ward',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['ward']
    });

    res.status(200).json({
      success: true,
      data: {
        total: totalComplaints,
        pending: pendingComplaints,
        inProgress: inProgressComplaints,
        resolved: resolvedComplaints,
        rejected: rejectedComplaints,
        categoryStats,
        wardStats
      }
    });
  } catch (error) {
    console.error('Get complaint stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

