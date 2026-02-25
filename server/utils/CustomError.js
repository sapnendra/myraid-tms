/**
 * CustomError.js – Extends the native Error with an HTTP status code.
 * Centralised error creation prevents magic numbers scattered through controllers.
 */
class CustomError extends Error {
  /**
   * @param {string} message  Human-readable message (returned to the client).
   * @param {number} statusCode  HTTP status code.
   * @param {Array|null} errors  Optional array of field-level validation errors.
   */
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = 'CustomError';
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = CustomError;
