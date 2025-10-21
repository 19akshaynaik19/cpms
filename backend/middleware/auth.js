const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check for token in cookies (if using cookie-based auth)
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Token is valid but user not found'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account has been deactivated'
        });
      }

      // Check if account is locked
      if (user.isLocked) {
        return res.status(423).json({
          success: false,
          message: 'Account is temporarily locked due to multiple failed login attempts'
        });
      }

      // Add user to request object
      req.user = user;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired'
        });
      } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token'
        });
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Please login first.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }

    next();
  };
};

// Check if user owns resource or is admin
const ownerOrAdmin = (resourceUserField = 'user') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Please login first.'
        });
      }

      // Admin can access everything
      if (req.user.role === 'admin') {
        return next();
      }

      // For other users, check ownership
      const resourceId = req.params.id;
      if (!resourceId) {
        return res.status(400).json({
          success: false,
          message: 'Resource ID is required'
        });
      }

      // This middleware assumes the resource has a field that references the user
      // The actual implementation would depend on the specific resource model
      req.isOwner = true; // Placeholder - implement actual ownership check
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error in authorization'
      });
    }
  };
};

// Check if student profile is complete
const requireCompleteProfile = async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return next();
    }

    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(400).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Check if required fields are filled
    const requiredFields = [
      'studentId',
      'academicInfo.batch',
      'academicInfo.branch',
      'academicInfo.cgpa'
    ];

    for (const field of requiredFields) {
      const value = field.split('.').reduce((obj, key) => obj?.[key], student);
      if (!value) {
        return res.status(400).json({
          success: false,
          message: 'Please complete your profile before accessing this resource',
          missingField: field
        });
      }
    }

    req.student = student;
    next();
  } catch (error) {
    console.error('Profile check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in profile verification'
    });
  }
};

// Check if company is verified
const requireVerifiedCompany = async (req, res, next) => {
  try {
    if (req.user.role !== 'company') {
      return next();
    }

    const company = await Company.findOne({ user: req.user._id });
    if (!company) {
      return res.status(400).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    if (!company.verificationInfo.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Company verification is required to access this resource'
      });
    }

    req.company = company;
    next();
  } catch (error) {
    console.error('Company verification check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in company verification'
    });
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (req, res, next) => {
  // This would integrate with express-rate-limit for specific operations
  // like password reset, account creation, etc.
  next();
};

// Two-factor authentication check
const requireTwoFactor = async (req, res, next) => {
  try {
    if (!req.user.twoFactorEnabled) {
      return next();
    }

    const twoFactorToken = req.headers['x-2fa-token'];
    if (!twoFactorToken) {
      return res.status(401).json({
        success: false,
        message: 'Two-factor authentication token required',
        requiresTwoFactor: true
      });
    }

    // Verify 2FA token (implementation would use speakeasy)
    const speakeasy = require('speakeasy');
    const verified = speakeasy.totp.verify({
      secret: req.user.twoFactorSecret,
      encoding: 'base32',
      token: twoFactorToken,
      window: 2
    });

    if (!verified) {
      return res.status(401).json({
        success: false,
        message: 'Invalid two-factor authentication token'
      });
    }

    next();
  } catch (error) {
    console.error('2FA verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in two-factor authentication'
    });
  }
};

// Log user activity
const logActivity = (action) => {
  return async (req, res, next) => {
    try {
      if (req.user) {
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('User-Agent');
        
        await req.user.logActivity(action, ipAddress, userAgent);
      }
      next();
    } catch (error) {
      console.error('Activity logging error:', error);
      // Don't block the request if logging fails
      next();
    }
  };
};

module.exports = {
  protect,
  authorize,
  ownerOrAdmin,
  requireCompleteProfile,
  requireVerifiedCompany,
  sensitiveOperationLimit,
  requireTwoFactor,
  logActivity
};