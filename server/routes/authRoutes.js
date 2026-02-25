/**
 * authRoutes.js – Authentication endpoints.
 */
const router = require('express').Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { registerRules, loginRules } = require('../validators/authValidator');

router.post('/register', authRateLimiter, registerRules, validate, authController.register);
router.post('/login', authRateLimiter, loginRules, validate, authController.login);
router.post('/logout', authController.logout); // No authenticate — always allow clearing cookies
router.get('/me', authenticate, authController.getMe);

// Google OAuth
router.get('/google', authController.googleAuth);
router.get('/google/callback', ...authController.googleCallback);

module.exports = router;
