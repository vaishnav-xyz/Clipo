/**
 * Role-Based Access Control middleware.
 * Must be used AFTER authMiddleware (req.user is the full User document).
 */

const ROLE_HIERARCHY = {
  user: 0,
  moderator: 1,
  admin: 2,
  superadmin: 3
};

const rbacMiddleware = (requiredRole) => {
  return (req, res, next) => {
    try {
      // req.user is set by authMiddleware as the full Mongoose document
      if (!req.user || !req.user._id) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const userRoleLevel = ROLE_HIERARCHY[req.user.role] || 0;
      const requiredRoleLevel = ROLE_HIERARCHY[requiredRole] || 0;

      if (userRoleLevel < requiredRoleLevel) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }

      next();
    } catch (err) {
      console.error('RBAC middleware error:', err);
      res.status(500).json({ message: 'Authorization error' });
    }
  };
};

// Export both the middleware factory and the hierarchy for use in admin routes
rbacMiddleware.ROLE_HIERARCHY = ROLE_HIERARCHY;

module.exports = rbacMiddleware;
