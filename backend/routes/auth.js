const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const { generateTokenResponse, verifyRefreshToken } = require('../utils/jwt');
const { protect, authorize, logActivity } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendEmail } = require('../utils/email');

const router = express.Router();

// Validation rules
const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('role')
    .isIn(['student', 'company'])
    .withMessage('Role must be either student or company'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  // Check validation results
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { name, email, password, role, phone, studentId, companyName } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  // Create user
  const user = new User({
    name,
    email,
    password,
    role,
    phone
  });

  await user.save();

  // Create role-specific profile
  if (role === 'student') {
    if (!studentId) {
      throw new AppError('Student ID is required for student registration', 400);
    }

    const student = new Student({
      user: user._id,
      studentId: studentId.toUpperCase(),
      academicInfo: {
        batch: new Date().getFullYear() // Default to current year
      }
    });

    await student.save();
  } else if (role === 'company') {
    if (!companyName) {
      throw new AppError('Company name is required for company registration', 400);
    }

    const company = new Company({
      user: user._id,
      companyInfo: {
        name: companyName,
        industry: 'Other', // Default value
        size: 'startup' // Default value
      },
      contactInfo: {
        primaryContact: {
          name,
          email,
          phone: phone || ''
        }
      }
    });

    await company.save();
  }

  // Generate verification token
  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.verificationToken = verificationToken;
  user.verificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  await user.save();

  // Send verification email
  try {
    await sendEmail({
      to: user.email,
      subject: 'Verify Your CPMS Account',
      template: 'verification',
      data: {
        name: user.name,
        verificationUrl: `${req.protocol}://${req.get('host')}/api/auth/verify/${verificationToken}`
      }
    });
  } catch (error) {
    console.error('Email sending failed:', error);
    // Don't throw error, just log it
  }

  // Generate token response
  const tokenResponse = generateTokenResponse(user);

  res.status(201).json({
    success: true,
    message: 'User registered successfully. Please check your email for verification.',
    data: tokenResponse
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  // Check validation results
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { email, password, twoFactorToken } = req.body;

  // Find user and include password
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check if account is locked
  if (user.isLocked) {
    throw new AppError('Account is temporarily locked due to multiple failed login attempts', 423);
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    // Increment login attempts
    await user.incLoginAttempts();
    throw new AppError('Invalid email or password', 401);
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AppError('Account has been deactivated', 401);
  }

  // Check two-factor authentication
  if (user.twoFactorEnabled) {
    if (!twoFactorToken) {
      return res.status(200).json({
        success: true,
        message: 'Two-factor authentication required',
        requiresTwoFactor: true,
        userId: user._id
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: twoFactorToken,
      window: 2
    });

    if (!verified) {
      throw new AppError('Invalid two-factor authentication token', 401);
    }
  }

  // Reset login attempts on successful login
  if (user.loginAttempts > 0) {
    await user.resetLoginAttempts();
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Log activity
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');
  await user.logActivity('login', ipAddress, userAgent);

  // Generate token response
  const tokenResponse = generateTokenResponse(user);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: tokenResponse
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  // But we can log the activity and invalidate refresh tokens
  
  const { refreshToken } = req.body;
  
  if (refreshToken && req.user) {
    // Remove refresh token from user's token array
    req.user.refreshTokens = req.user.refreshTokens.filter(
      token => token.token !== refreshToken
    );
    await req.user.save();
  }

  // Log activity
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');
  await req.user.logActivity('logout', ipAddress, userAgent);

  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400);
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    // Find user
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check if refresh token exists in user's tokens
    const tokenExists = user.refreshTokens.some(token => token.token === refreshToken);
    if (!tokenExists) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Generate new token response
    const tokenResponse = generateTokenResponse(user);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokenResponse
    });
  } catch (error) {
    throw new AppError('Invalid refresh token', 401);
  }
});

// @desc    Verify email
// @route   GET /api/auth/verify/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const user = await User.findOne({
    verificationToken: token,
    verificationExpire: { $gt: Date.now() }
  });

  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationExpire = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Email verified successfully'
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if user exists or not
    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  await user.save();

  // Send reset email
  try {
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      template: 'password-reset',
      data: {
        name: user.name,
        resetUrl: `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`
      }
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    throw new AppError('Email could not be sent', 500);
  }

  res.status(200).json({
    success: true,
    message: 'Password reset email sent'
  });
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  // Generate token response
  const tokenResponse = generateTokenResponse(user);

  res.status(200).json({
    success: true,
    message: 'Password reset successful',
    data: tokenResponse
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  let profileData = null;

  // Get role-specific profile data
  if (req.user.role === 'student') {
    profileData = await Student.findOne({ user: req.user._id });
  } else if (req.user.role === 'company') {
    profileData = await Company.findOne({ user: req.user._id });
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      profile: profileData
    }
  });
});

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required', 400);
  }

  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters', 400);
  }

  // Get user with password
  const user = await User.findById(req.user._id).select('+password');

  // Check current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully'
  });
});

// @desc    Setup two-factor authentication
// @route   POST /api/auth/setup-2fa
// @access  Private
const setupTwoFactor = asyncHandler(async (req, res) => {
  const secret = speakeasy.generateSecret({
    name: `CPMS (${req.user.email})`,
    issuer: 'College Placement Management System'
  });

  // Generate QR code
  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

  // Save secret to user (temporarily)
  req.user.twoFactorSecret = secret.base32;
  await req.user.save();

  res.status(200).json({
    success: true,
    data: {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      manualEntryKey: secret.base32
    }
  });
});

// @desc    Verify and enable two-factor authentication
// @route   POST /api/auth/verify-2fa
// @access  Private
const verifyTwoFactor = asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw new AppError('Two-factor token is required', 400);
  }

  const verified = speakeasy.totp.verify({
    secret: req.user.twoFactorSecret,
    encoding: 'base32',
    token,
    window: 2
  });

  if (!verified) {
    throw new AppError('Invalid two-factor token', 400);
  }

  req.user.twoFactorEnabled = true;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Two-factor authentication enabled successfully'
  });
});

// @desc    Disable two-factor authentication
// @route   POST /api/auth/disable-2fa
// @access  Private
const disableTwoFactor = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    throw new AppError('Password is required to disable 2FA', 400);
  }

  // Get user with password
  const user = await User.findById(req.user._id).select('+password');

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid password', 401);
  }

  user.twoFactorEnabled = false;
  user.twoFactorSecret = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Two-factor authentication disabled successfully'
  });
});

// Routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/logout', protect, logActivity('logout'), logout);
router.post('/refresh', refreshToken);
router.get('/verify/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);
router.post('/setup-2fa', protect, setupTwoFactor);
router.post('/verify-2fa', protect, verifyTwoFactor);
router.post('/disable-2fa', protect, disableTwoFactor);

module.exports = router;