/**
 * Complaint Routes
 */

const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaint.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const {
  complaintValidation,
  updateComplaintStatusValidation
} = require('../utils/validators');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'complaints');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});

const upload = multer({ storage: storage });

// Citizen routes
router.post('/', authenticate, upload.array('attachments', 5), complaintValidation, complaintController.createComplaint);
router.get('/my-complaints', authenticate, complaintController.getMyComplaints);
router.get('/:id', authenticate, complaintController.getComplaintById);

// Admin routes
router.get('/', authenticate, requireRole('admin'), complaintController.getAllComplaints);
router.put('/:id/status', authenticate, requireRole('admin'), updateComplaintStatusValidation, complaintController.updateComplaintStatus);
router.get('/stats/overview', authenticate, requireRole('admin'), complaintController.getComplaintStats);

module.exports = router;






