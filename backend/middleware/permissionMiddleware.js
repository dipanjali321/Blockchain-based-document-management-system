const checkAdminPermissions = (requiredPermission) => {
  return (req, res, next) => {
    try {
      // Check if user exists and has admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ 
          success: false,
          message: 'Admin access required' 
        });
      }

      // Check if user has the required permission
      if (requiredPermission && !req.user.permissions.includes(requiredPermission)) {
        return res.status(403).json({ 
          success: false,
          message: `Permission required: ${requiredPermission}` 
        });
      }

      // Add admin context to request
      req.isAdmin = true;
      req.adminPermissions = req.user.permissions;

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Permission check failed' 
      });
    }
  };
};

module.exports = checkAdminPermissions;
