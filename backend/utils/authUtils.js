/**
 * Enhanced Auth Utilities
 * Refresh tokens, password reset tokens, rate limiting config
 */

const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

// JWT Secret Keys
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'your-access-secret-change-in-prod';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-change-in-prod';
const RESET_SECRET = process.env.JWT_RESET_SECRET || 'your-reset-secret-change-in-prod';

// Token expiries
const ACCESS_EXPIRY = '15m';
const REFRESH_EXPIRY = '7d';
const RESET_EXPIRY = '1h';

/**
 * Generate access token (short-lived)
 */
function generateAccessToken(userId, role) {
  return jwt.sign(
    { id: userId, role },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRY }
  );
}

/**
 * Generate refresh token (long-lived)
 */
function generateRefreshToken(userId) {
  return jwt.sign(
    { id: userId },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRY }
  );
}

/**
 * Generate password reset token
 */
function generateResetToken(userId, email) {
  return jwt.sign(
    { id: userId, email },
    RESET_SECRET,
    { expiresIn: RESET_EXPIRY }
  );
}

/**
 * Verify refresh token and issue new access token
 */
function refreshAccessToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    return generateAccessToken(decoded.id, decoded.role);
  } catch (err) {
    throw new Error('Invalid or expired refresh token');
  }
}

/**
 * Verify password reset token
 */
function verifyResetToken(token) {
  try {
    const decoded = jwt.verify(token, RESET_SECRET);
    return decoded;
  } catch (err) {
    throw new Error('Invalid or expired reset token');
  }
}

/**
 * Rate limiters
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per windowMs
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour per IP
  message: 'Too many registrations, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

const complaintLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 complaints per hour per user
  message: 'Too many complaints submitted, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req, res) => req.user?.id || req.ip // rate limit by user ID if authenticated
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
  refreshAccessToken,
  verifyResetToken,
  loginLimiter,
  registerLimiter,
  complaintLimiter,
  apiLimiter,
  TOKEN_EXPIRIES: {
    ACCESS: ACCESS_EXPIRY,
    REFRESH: REFRESH_EXPIRY,
    RESET: RESET_EXPIRY
  }
};
