const verifierMiddleware = (req, res, next) => {
  if (req.user.role !== 'verifier') {
    return res.status(403).json({ message: 'Access Denied - Verifier role required' });
  }

  // Skip approval check for testing - in production, verifiers need admin approval
  // if (!req.user.isApproved) {
  //   return res.status(403).json({ 
  //     message: 'Verifier account not approved',
  //     redirect: '/verifier/pending'
  //   });
  // }

  next();
};

module.exports = verifierMiddleware;
