const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  enableTwoFactor,
  verifyTwoFactor
} = require('../controllers/authController');
const { protect, authLimiter } = require('../middleware/auth');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', protect, getMe);
router.post('/2fa/enable', protect, enableTwoFactor);
router.post('/2fa/verify', protect, verifyTwoFactor);

module.exports = router;
