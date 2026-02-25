/**
 * authController.js – Handles HTTP concerns for authentication.
 * Delegates business logic to authService.
 */
const passport = require('passport');
require('../config/passport'); // register strategy
const authService = require('../services/authService');
const { sendSuccess } = require('../utils/responseFormatter');
const asyncWrapper = require('../utils/asyncWrapper');
const { cookieOptions } = require('../utils/jwt');
const { NODE_ENV, FRONTEND_URL, COOKIE_DOMAIN } = require('../config/env');

const IS_PROD = NODE_ENV === 'production';

/* ─── Token cookie helper ──────────────────────────────────────────── */
const setAuthCookies = (res, accessToken, refreshToken) => {
  const domain = IS_PROD && COOKIE_DOMAIN ? COOKIE_DOMAIN : undefined;
  // Access token: 15 min
  res.cookie('accessToken', accessToken, {
    ...cookieOptions(IS_PROD, domain),
    maxAge: 15 * 60 * 1000,
  });
  // Refresh token: 7 days
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions(IS_PROD, domain),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

/* ─── POST /api/v1/auth/register ─────────────────────────────────────────── */
const register = asyncWrapper(async (req, res) => {
  const { name, email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.register({ name, email, password });

  setAuthCookies(res, accessToken, refreshToken);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: { user },
  });
});

/* ─── POST /api/v1/auth/login ────────────────────────────────────────────── */
const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.login({ email, password });

  setAuthCookies(res, accessToken, refreshToken);

  sendSuccess(res, {
    message: 'Logged in successfully.',
    data: { user },
  });
});

/* ─── POST /api/v1/auth/logout ───────────────────────────────────────────── */
const logout = asyncWrapper(async (req, res) => {
  // Best-effort: try to invalidate the refresh token if we can decode the cookie
  try {
    const { verifyAccessToken } = require('../utils/jwt');
    const token = req.cookies?.accessToken;
    if (token) {
      const decoded = verifyAccessToken(token);
      await authService.logout(decoded.userId);
    }
  } catch {
    // Ignore — always clear cookies regardless
  }

  const domain = IS_PROD && COOKIE_DOMAIN ? COOKIE_DOMAIN : undefined;
  const clearOptions = cookieOptions(IS_PROD, domain);
  res.clearCookie('accessToken', clearOptions);
  res.clearCookie('refreshToken', clearOptions);

  sendSuccess(res, { message: 'Logged out successfully.' });
});

/* ─── GET /api/v1/auth/me ────────────────────────────────────────────────── */
const User = require('../models/User');

const getMe = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.user.userId).select('name email role avatar authProvider createdAt updatedAt');
  sendSuccess(res, { data: { user } });
});

/* ─── GET /api/v1/auth/google ────────────────────────────────────────────── */
const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
});

/* ─── GET /api/v1/auth/google/callback ───────────────────────────────────── */
const googleCallback = [
  passport.authenticate('google', { session: false, failureRedirect: `${FRONTEND_URL}/login?error=google_auth_failed` }),
  asyncWrapper(async (req, res) => {
    const { accessToken, refreshToken } = await authService.googleAuth(req.user);

    setAuthCookies(res, accessToken, refreshToken);

    res.redirect(`${FRONTEND_URL}/auth/callback`);
  }),
];

module.exports = { register, login, logout, getMe, googleAuth, googleCallback };
