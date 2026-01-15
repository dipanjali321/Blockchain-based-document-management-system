const adminMiddleware = (req, res, next) => {
  // Check if user exists from auth middleware
  if (!req.user) {
    return res.status(401).json({ 
      message: 'Authentication required for admin access',
      code: 'ADMIN_AUTH_REQUIRED'
    });
  }

  // Check if user has admin role
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      message: 'Administrator access required',
      code: 'ADMIN_ACCESS_DENIED',
      requiredRole: 'admin',
      currentRole: req.user.role
    });
  }

  // Check if admin account is active
  if (!req.user.isActive) {
    return res.status(403).json({ 
      message: 'Administrator account is deactivated',
      code: 'ADMIN_ACCOUNT_DEACTIVATED'
    });
  }

  // Add admin-specific metadata to request
  req.isAdmin = true;
  req.adminPermissions = {
    canManageUsers: true,
    canManageVerifiers: true,
    canViewAuditLogs: true,
    canManageSystem: true,
    canApproveVerifiers: true,
    canRemoveUsers: true,
    canUpdateRoles: true
  };

  next();
};

module.exports = adminMiddleware;
