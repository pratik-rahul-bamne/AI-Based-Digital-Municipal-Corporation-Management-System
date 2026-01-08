/**
 * Role-based Authorization Middleware
 * Checks if user has required role to access resource
 */

/**
 * Require specific role(s) to access route
 * @param {String|Array} roles - Required role(s)
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Flatten roles array if nested
    const requiredRoles = roles.flat();

    // Check if user has required role
    if (!requiredRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

/**
 * Require admin role
 */
const requireAdmin = requireRole('admin');

/**
 * Require citizen role
 */
const requireCitizen = requireRole('citizen');

module.exports = {
  requireRole,
  requireAdmin,
  requireCitizen
};






