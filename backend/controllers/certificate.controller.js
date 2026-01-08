/**
 * Certificate Controller
 * Handles certificate requests (birth/death certificates)
 */

const Certificate = require('../models/Certificate');
const User = require('../models/User');
const { sendCertificateStatusEmail } = require('../config/mail');
const { validationResult } = require('express-validator');
const { fn, col } = require('sequelize');

/**
 * Apply for certificate (Citizen)
 */
exports.applyForCertificate = async (req, res) => {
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
      type,
      applicantName,
      applicantRelation,
      personName,
      dateOfEvent,
      placeOfEvent,
      fatherName,
      motherName,
      address
    } = req.body;

    // Handle document uploads
    const documents = req.files ? req.files.map(file => ({
      name: file.originalname,
      url: `/uploads/certificates/${file.filename}`,
      type: file.mimetype
    })) : [];

    const certificate = await Certificate.create({
      userId: req.user.id,
      type,
      applicantName,
      applicantRelation: applicantRelation || null,
      personName,
      dateOfEvent,
      placeOfEvent,
      fatherName: fatherName || null,
      motherName: motherName || null,
      address,
      documents,
      status: 'pending'
    });

    // Fetch certificate with user details
    const certificateWithUser = await Certificate.findByPk(certificate.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Certificate application submitted successfully',
      data: { certificate: certificateWithUser }
    });
  } catch (error) {
    console.error('Apply certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get my certificate applications (Citizen)
 */
exports.getMyCertificates = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { userId: req.user.id };
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const { count, rows } = await Certificate.findAndCountAll({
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
        certificates: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get single certificate by ID
 */
exports.getCertificateById = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // Check if user owns this certificate or is admin
    if (certificate.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: { certificate }
    });
  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get all certificate applications (Admin only)
 */
exports.getAllCertificates = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const { count, rows } = await Certificate.findAndCountAll({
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
        certificates: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Update certificate status (Admin only)
 */
exports.updateCertificateStatus = async (req, res) => {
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
    const { status, adminNotes, certificateNumber } = req.body;

    const certificate = await Certificate.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'mobile']
      }]
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // Update status
    certificate.status = status;
    if (adminNotes) certificate.adminNotes = adminNotes;
    if (certificateNumber) certificate.certificateNumber = certificateNumber;

    if (status === 'issued') {
      certificate.issuedDate = new Date();
      // Handle certificate file upload if present
      if (req.file) {
        certificate.certificateFileUrl = `/uploads/certificates/issued/${req.file.filename}`;
      }
    }

    await certificate.save();

    // Send email notification to citizen
    if (certificate.user && certificate.user.email) {
      await sendCertificateStatusEmail(certificate.user.email, {
        type: certificate.type,
        status: certificate.status
      });
    }

    res.status(200).json({
      success: true,
      message: 'Certificate status updated successfully',
      data: { certificate }
    });
  } catch (error) {
    console.error('Update certificate status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get certificate statistics (Admin only)
 */
exports.getCertificateStats = async (req, res) => {
  try {
    const totalCertificates = await Certificate.count();
    const pendingCertificates = await Certificate.count({ where: { status: 'pending' } });
    const underReviewCertificates = await Certificate.count({ where: { status: 'under_review' } });
    const approvedCertificates = await Certificate.count({ where: { status: 'approved' } });
    const issuedCertificates = await Certificate.count({ where: { status: 'issued' } });
    const rejectedCertificates = await Certificate.count({ where: { status: 'rejected' } });

    // Type-wise statistics
    const typeStats = await Certificate.findAll({
      attributes: [
        'type',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['type']
    });

    res.status(200).json({
      success: true,
      data: {
        total: totalCertificates,
        pending: pendingCertificates,
        underReview: underReviewCertificates,
        approved: approvedCertificates,
        issued: issuedCertificates,
        rejected: rejectedCertificates,
        typeStats
      }
    });
  } catch (error) {
    console.error('Get certificate stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

