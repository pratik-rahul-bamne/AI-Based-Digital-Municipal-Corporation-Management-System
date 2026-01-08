/**
 * Certificate Routes
 */

const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificate.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const multer = require('multer');
const path = require('path');
const {
  certificateValidation,
  updateCertificateStatusValidation
} = require('../utils/validators');

// Configure multer for document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/certificates/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cert-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and PDF files are allowed'));
    }
  }
});

// Citizen routes
router.post('/apply', authenticate, upload.array('documents', 5), certificateValidation, certificateController.applyForCertificate);
router.get('/my-certificates', authenticate, certificateController.getMyCertificates);
router.get('/:id', authenticate, certificateController.getCertificateById);

// Admin routes
router.get('/', authenticate, requireRole('admin'), certificateController.getAllCertificates);
router.put('/:id/status', authenticate, requireRole('admin'), upload.single('certificateFile'), updateCertificateStatusValidation, certificateController.updateCertificateStatus);
router.get('/stats/overview', authenticate, requireRole('admin'), certificateController.getCertificateStats);

module.exports = router;






