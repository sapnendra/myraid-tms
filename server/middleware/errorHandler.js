/**
 * errorHandler.js – Centralised, production-safe error handler.
 * Never leaks stack traces or internal details to the client in production.
 */
const { sendError } = require('../utils/responseFormatter');
const { NODE_ENV } = require('../config/env');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  const isProduction = NODE_ENV === 'production';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, { statusCode: 422, message: 'Validation failed.', errors });
  }

  // Mongoose duplicate key (e.g., unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return sendError(res, {
      statusCode: 409,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already in use.`,
    });
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return sendError(res, { statusCode: 400, message: 'Invalid resource identifier.' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, { statusCode: 401, message: 'Invalid or expired token.' });
  }

  // Our own CustomError
  if (err.name === 'CustomError') {
    return sendError(res, {
      statusCode: err.statusCode || 400,
      message: err.message,
      errors: err.errors || null,
    });
  }

  // Unknown / unexpected errors
  if (!isProduction) {
    console.error('[ErrorHandler]', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: isProduction ? 'Something went wrong. Please try again later.' : err.message,
  });
};

module.exports = errorHandler;
