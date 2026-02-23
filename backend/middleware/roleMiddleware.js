/**
 * Role-based access control middleware.
 * Use after protect() so req.user is set.
 *
 * Usage: requireRole('admin'), requireRole('admin', 'recruiter'), etc.
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

// Convenience middleware for each role
export const adminOnly = requireRole('admin');
export const studentOnly = requireRole('student');
export const recruiterOnly = requireRole('recruiter');
