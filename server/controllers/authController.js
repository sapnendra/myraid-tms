/**
 * authController.js – Handles HTTP concerns for authentication.
 * Delegates business logic to authService.
 */
const authService = require('../services/authService');
const { sendSuccess } = require('../utils/responseFormatter');
const asyncWrapper = require('../utils/asyncWrapper');
const { cookieOptions } = require('../utils/jwt');
const { NODE_ENV } = require('../config/env');

const IS_PROD = NODE_ENV === 'production';

/* ─── Token cookie helper ────────────────────────────────────────────────── */
const setAuthCookies = (res, accessToken, refreshToken) => {
  // Access token: 15 min
  res.cookie('accessToken', accessToken, {
    ...cookieOptions(IS_PROD),
    maxAge: 15 * 60 * 1000,
  });
  // Refresh token: 7 days
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions(IS_PROD),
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
  if (req.user?.userId) {
    await authService.logout(req.user.userId);
  }

  const clearOptions = cookieOptions(IS_PROD);
  res.clearCookie('accessToken', clearOptions);
  res.clearCookie('refreshToken', clearOptions);

  sendSuccess(res, { message: 'Logged out successfully.' });
});

/* ─── GET /api/v1/auth/me ────────────────────────────────────────────────── */
const getMe = asyncWrapper(async (req, res) => {
  sendSuccess(res, { data: { user: req.user } });
});

module.exports = { register, login, logout, getMe };
