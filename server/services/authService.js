/**
 * authService.js – Business logic for authentication.
 * Controllers delegate to this layer; keeps controllers thin.
 */
const User = require('../models/User');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const CustomError = require('../utils/CustomError');

/**
 * Register a new user.
 * @param {{ name, email, password }} data
 * @returns {{ user, accessToken, refreshToken }}
 */
const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new CustomError('An account with this email already exists.', 409);
  }

  const user = await User.create({ name, email, password });

  const accessToken = generateAccessToken(user._id.toString());
  const refreshToken = generateRefreshToken(user._id.toString());

  // Persist refresh token (hashed in a real high-security system, stored plain here for brevity)
  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

/**
 * Authenticate an existing user.
 * Throws CustomError on invalid credentials (generic message to prevent user enumeration).
 * @param {{ email, password }} credentials
 * @returns {{ user, accessToken, refreshToken }}
 */
const login = async ({ email, password }) => {
  // Explicitly select password (excluded by default in schema)
  const user = await User.findOne({ email }).select('+password +refreshToken');

  if (!user || !user.isActive) {
    throw new CustomError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new CustomError('Invalid email or password.', 401);
  }

  const accessToken = generateAccessToken(user._id.toString());
  const refreshToken = generateRefreshToken(user._id.toString());

  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

/**
 * Invalidate the refresh token on logout.
 * @param {string} userId
 */
const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

/**
 * Issue tokens for an OAuth-authenticated user (already created/found by Passport).
 * @param {import('../models/User')} user
 * @returns {{ user, accessToken, refreshToken }}
 */
const googleAuth = async (user) => {
  const accessToken = generateAccessToken(user._id.toString());
  const refreshToken = generateRefreshToken(user._id.toString());

  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

module.exports = { register, login, logout, googleAuth };
