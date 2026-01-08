/**
 * Error Handling Middleware
 * Centralized error handling for the application
 */

const HttpException = require('../utils/HttpException');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // HttpException instances
  if (err instanceof HttpException) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      timestamp: err.timestamp,
      ...(err.details && { details: err.details })
    });
  }

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  // Sequelize unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Duplicate entry. This record already exists.',
      field: err.errors[0]?.path || 'unknown'
    });
  }

  // Sequelize foreign key constraint errors
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid reference. Related record does not exist.'
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired. Please login again.'
    });
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large'
      });
    }
    return res.status(400).json({
      success: false,
      message: 'File upload error',
      error: err.message
    });
  }

  // Default error response
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  const userFriendlyMessage = getUserFriendlyMessage(statusCode, message);

  res.status(statusCode).json({
    success: false,
    message: userFriendlyMessage,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Convert technical errors to user-friendly messages
 */
function getUserFriendlyMessage(statusCode, technicalMessage) {
  const messages = {
    400: 'Invalid request. Please check your input.',
    401: 'Unauthorized. Please login.',
    403: 'Forbidden. You do not have permission.',
    404: 'Resource not found.',
    409: 'Conflict. This resource already exists.',
    422: 'Validation failed. Please check your input.',
    500: 'Server error. Please try again later.',
    503: 'Service temporarily unavailable.'
  };
  return messages[statusCode] || technicalMessage;
}

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
  HttpException
};






