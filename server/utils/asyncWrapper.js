/**
 * asyncWrapper.js – Wraps async route handlers to eliminate try/catch boilerplate.
 * Passes any thrown error to Express's next() so the global error handler handles it.
 * @param {Function} fn  Async controller function.
 * @returns {Function}  Express middleware.
 */
const asyncWrapper = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncWrapper;
