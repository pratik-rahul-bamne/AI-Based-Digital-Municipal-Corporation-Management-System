/**
 * JWT Configuration
 * Handles token generation and verification
 */

const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate secure JWT secret if not provided
const generateSecureKey = () => {
  try {
    return require('crypto').randomBytes(32).toString('hex');
  } catch (err) {
    return 'dev-key-' + Math.random().toString(36).substr(2, 9);
  }
};

const JWT_SECRET = process.env.JWT_SECRET || generateSecureKey();
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Generate JWT token for user
 * @param {Object} payload - User data to encode in token
 * @returns {String} JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      role: payload.role
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );
};

/**
 * Verify JWT token
 * @param {String} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Decode JWT token without verification (for debugging)
 * @param {String} token - JWT token to decode
 * @returns {Object} Decoded token payload
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  JWT_SECRET
};






