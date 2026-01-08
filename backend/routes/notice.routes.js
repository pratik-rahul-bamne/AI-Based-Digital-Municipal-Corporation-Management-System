/**
 * Notice Routes
 */

const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/notice.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const multer = require('multer');
const path = require('path');
const { noticeValidation } = require('../utils/validators');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/notices/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'notice-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image, PDF, and document files are allowed'));
    }
  }
});

// Public routes
router.get('/active', noticeController.getActiveNotices);
router.get('/:id', noticeController.getNoticeById);

// Admin routes
router.post('/', authenticate, requireRole('admin'), upload.single('file'), noticeValidation, noticeController.createNotice);
router.get('/admin/all', authenticate, requireRole('admin'), noticeController.getAllNotices);
router.put('/:id', authenticate, requireRole('admin'), upload.single('file'), noticeValidation, noticeController.updateNotice);
router.delete('/:id', authenticate, requireRole('admin'), noticeController.deleteNotice);

module.exports = router;






