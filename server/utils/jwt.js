/**
 * jwt.js – JWT generation and verification helpers.
 */
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN } = require('../config/env');

/**
 * Generate a short-lived access token containing the userId.
 * @param {string} userId
 * @returns {string} signed JWT
 */
const generateAccessToken = (userId) =>
  jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

/**
 * Generate a long-lived refresh token.
 * @param {string} userId
 * @returns {string} signed refresh JWT
 */
const generateRefreshToken = (userId) =>
  jwt.sign({ userId }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });

/**
 * Verify an access token.
 * Throws JsonWebTokenError / TokenExpiredError on failure.
 * @param {string} token
 * @returns {{ userId: string }}
 */
const verifyAccessToken = (token) => jwt.verify(token, JWT_SECRET);

/**
 * Verify a refresh token.
 * @param {string} token
 * @returns {{ userId: string }}
 */
const verifyRefreshToken = (token) => jwt.verify(token, REFRESH_TOKEN_SECRET);

/**
 * Cookie options shared between access-token and logout flows.
 * Secure=true only in production to allow HTTP dev testing.
 * domain: set to parent domain in production (e.g. .sapnendra.tech) so all
 * subdomains share the cookie and Next.js Edge proxy can read it.
 */
const cookieOptions = (isProduction, domain) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  ...(domain ? { domain } : {}),
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  cookieOptions,
};
