/**
 * Validation Rules
 * Express-validator rules for request validation
 */

const { body, param, query } = require('express-validator');

// User registration validation
exports.registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('mobile')
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

// OTP request validation
exports.otpRequestValidation = [
  body('email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('mobile')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number'),
  body().custom((value) => {
    if (!value.email && !value.mobile) {
      throw new Error('Either email or mobile must be provided');
    }
    return true;
  })
];

// OTP verification validation
exports.otpVerificationValidation = [
  body('email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('mobile')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number'),
  body('otp')
    .trim()
    .isLength({ min: 6, max: 6 })
    .matches(/^[0-9]+$/)
    .withMessage('OTP must be 6 digits'),
  body().custom((value) => {
    if (!value.email && !value.mobile) {
      throw new Error('Either email or mobile must be provided');
    }
    return true;
  })
];

// Login validation
exports.loginValidation = [
  body('email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('mobile')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  body().custom((value) => {
    if (!value.email && !value.mobile) {
      throw new Error('Either email or mobile must be provided');
    }
    return true;
  })
];

// Profile update validation
exports.updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('mobile')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number')
];

// Change password validation
exports.changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
];

// Complaint validation
exports.complaintValidation = [
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('ward')
    .trim()
    .notEmpty()
    .withMessage('Ward is required'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Location must not exceed 255 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent')
];

// Update complaint status validation
exports.updateComplaintStatusValidation = [
  param('id')
    .isInt()
    .withMessage('Invalid complaint ID'),
  body('status')
    .isIn(['pending', 'in_progress', 'resolved', 'rejected'])
    .withMessage('Invalid status'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Admin notes must not exceed 2000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent')
];

// Notice validation
exports.noticeValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage('Description must be between 10 and 10000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category must not exceed 100 characters'),
  body('priority')
    .optional()
    .isIn(['normal', 'important', 'urgent'])
    .withMessage('Priority must be one of: normal, important, urgent'),
  body('targetAudience')
    .optional()
    .isIn(['all', 'citizens', 'specific_ward'])
    .withMessage('Target audience must be one of: all, citizens, specific_ward'),
  body('targetWard')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Target ward must not exceed 50 characters'),
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
];

// Certificate validation
exports.certificateValidation = [
  body('type')
    .isIn(['birth', 'death'])
    .withMessage('Certificate type must be birth or death'),
  body('applicantName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Applicant name must be between 2 and 100 characters'),
  body('applicantRelation')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Applicant relation must not exceed 50 characters'),
  body('personName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Person name must be between 2 and 100 characters'),
  body('dateOfEvent')
    .isISO8601()
    .withMessage('Date of event must be a valid date'),
  body('placeOfEvent')
    .trim()
    .notEmpty()
    .withMessage('Place of event is required'),
  body('fatherName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Father name must not exceed 100 characters'),
  body('motherName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Mother name must not exceed 100 characters'),
  body('address')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Address must be between 10 and 500 characters')
];

// Update certificate status validation
exports.updateCertificateStatusValidation = [
  param('id')
    .isInt()
    .withMessage('Invalid certificate ID'),
  body('status')
    .isIn(['pending', 'under_review', 'approved', 'rejected', 'issued'])
    .withMessage('Invalid status'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Admin notes must not exceed 2000 characters'),
  body('certificateNumber')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Certificate number must not exceed 50 characters')
];

// Feedback validation
exports.feedbackValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Comment must not exceed 2000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category must not exceed 100 characters'),
  body('serviceType')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Service type must not exceed 100 characters'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean'),
  body('citizenName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Citizen name must not exceed 100 characters'),
  body('citizenEmail')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('citizenMobile')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .matches(/^[0-9]+$/)
    .withMessage('Please provide a valid mobile number')
];

// Review feedback validation
exports.reviewFeedbackValidation = [
  param('id')
    .isInt()
    .withMessage('Invalid feedback ID'),
  body('adminResponse')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Admin response must not exceed 2000 characters')
];

// Chatbot log validation
exports.chatbotLogValidation = [
  body('sessionId')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Session ID must not exceed 100 characters'),
  body('question')
    .trim()
    .notEmpty()
    .withMessage('Question is required'),
  body('answer')
    .trim()
    .notEmpty()
    .withMessage('Answer is required'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category must not exceed 100 characters'),
  body('intent')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Intent must not exceed 100 characters'),
  body('confidence')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('Confidence must be between 0 and 1'),
  body('isHelpful')
    .optional()
    .isBoolean()
    .withMessage('isHelpful must be a boolean'),
  body('userRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('User rating must be between 1 and 5')
];

// Update chatbot log feedback validation
exports.updateChatbotLogFeedbackValidation = [
  param('id')
    .isInt()
    .withMessage('Invalid chatbot log ID'),
  body('isHelpful')
    .optional()
    .isBoolean()
    .withMessage('isHelpful must be a boolean'),
  body('userRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('User rating must be between 1 and 5')
];






