const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error('You do not have permission to perform this action');
      error.statusCode = 403;
      return next(error);
    }
    next();
  };
};

const requireAdmin = requireRole('admin');
const requireSubmitter = requireRole('submitter');

module.exports = { requireRole, requireAdmin, requireSubmitter };
