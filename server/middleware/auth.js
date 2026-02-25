/**
 * auth.js – JWT authentication middleware.
 * Reads the access token from HTTP-only cookie, verifies it, and attaches
 * the authenticated userId to req.user.
 */
const { verifyAccessToken } = require('../utils/jwt');
const CustomError = require('../utils/CustomError');
const asyncWrapper = require('../utils/asyncWrapper');
const User = require('../models/User');

const authenticate = asyncWrapper(async (req, _res, next) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    throw new CustomError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new CustomError('Session expired. Please log in again.', 401);
    }
    throw new CustomError('Invalid authentication token.', 401);
  }

  // Verify the user still exists and is active
  const user = await User.findById(decoded.userId).select('_id role isActive');
  if (!user || !user.isActive) {
    throw new CustomError('User account not found or deactivated.', 401);
  }

  req.user = { userId: user._id.toString(), role: user.role };
  next();
});

/**
 * Role-based authorisation guard (future RBAC).
 * @param  {...string} roles
 */
const authorize = (...roles) =>
  asyncWrapper(async (req, _res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new CustomError('You do not have permission to perform this action.', 403);
    }
    next();
  });

module.exports = { authenticate, authorize };
