export const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required for this operation.'
      });
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. This action is restricted to [${allowedRoles.join(', ')}] roles.`
      });
    }

    // Special check for NGO requesting actions: Must be verified!
    if (req.user.role === 'ngo' && allowedRoles.includes('ngo')) {
      const isVerified = req.user.account_status === 'verified' || 
                         (req.user.organization && req.user.organization.verification_status === 'verified');
      if (!isVerified && req.requireVerification !== false) {
        return res.status(403).json({
          success: false,
          isPendingVerification: true,
          message: 'Your NGO account is currently pending administrative verification. Only verified organizations may request food donations.'
        });
      }
    }

    next();
  };
};

export const requireVerifiedNGO = (req, res, next) => {
  if (!req.user || req.user.role !== 'ngo') {
    return res.status(403).json({
      success: false,
      message: 'Only registered NGOs can perform this operation.'
    });
  }

  const isVerified = req.user.account_status === 'verified' || 
                     (req.user.organization && req.user.organization.verification_status === 'verified');

  if (!isVerified) {
    return res.status(403).json({
      success: false,
      isPendingVerification: true,
      message: 'Your NGO account is currently pending administrative verification. You will be able to request donations once approved by the platform.'
    });
  }

  next();
};
