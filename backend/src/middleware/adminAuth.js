/**
 * Admin Authentication Middleware
 * Verifies that the authenticated user has admin role
 */

const adminAuth = (req, res, next) => {
  // First check if user is authenticated (should be done by auth middleware first)
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'You must be logged in to access this resource'
    });
  }

  // Check if user has admin role
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have permission to access this resource. Admin access required.'
    });
  }

  // User is admin, proceed to the next middleware/controller
  next();
};

module.exports = adminAuth;
