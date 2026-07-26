const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  register, login, logout, getMe, registerValidation, loginValidation,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Limit auth attempts to slow down brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many attempts, please try again later' },
});

router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;