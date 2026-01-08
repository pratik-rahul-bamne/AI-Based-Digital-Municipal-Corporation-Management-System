/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const {
  registerValidation,
  otpRequestValidation,
  otpVerificationValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation
} = require('../utils/validators');

// Public routes
router.post('/register', registerValidation, authController.register);
router.post('/request-otp', otpRequestValidation, authController.requestOTP);
router.post('/verify-otp', otpVerificationValidation, authController.verifyOTP);
router.post('/login', loginValidation, authController.login);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, updateProfileValidation, authController.updateProfile);
router.put('/change-password', authenticate, changePasswordValidation, authController.changePassword);

module.exports = router;






