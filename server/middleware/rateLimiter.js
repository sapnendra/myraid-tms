/**
 * rateLimiter.js – Express-rate-limit middleware configurations.
 * Separate limiters for global API and auth-specific endpoints.
 */
const rateLimit = require('express-rate-limit');
const {
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX,
  AUTH_RATE_LIMIT_MAX,
} = require('../config/env');

/** Applied globally to all /api/v1/* routes */
const globalRateLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  // Use IP; in production behind a reverse proxy, trust the first hop
  keyGenerator: (req) => req.ip,
});

/**
 * Stricter limiter for authentication routes.
 * Prevents brute-force attacks on login/register.
 */
const authRateLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
  skipSuccessfulRequests: true, // Only count failed attempts
});

module.exports = { globalRateLimiter, authRateLimiter };
