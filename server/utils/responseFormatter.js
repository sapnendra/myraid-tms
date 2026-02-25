/**
 * responseFormatter.js – Centralised API response helpers.
 * Ensures a consistent shape: { success, message, data, meta }
 */

/**
 * Success response.
 * @param {import('express').Response} res
 * @param {object} options
 */
const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null, meta = null } = {}) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  if (meta !== null) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

/**
 * Error response.
 * @param {import('express').Response} res
 * @param {object} options
 */
const sendError = (res, { statusCode = 500, message = 'Internal Server Error', errors = null } = {}) => {
  const payload = { success: false, message };
  if (errors !== null) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

/**
 * Pagination meta helper.
 */
const paginationMeta = ({ page, limit, total }) => ({
  page: Number(page),
  limit: Number(limit),
  totalItems: total,
  totalPages: Math.ceil(total / limit),
});

module.exports = { sendSuccess, sendError, paginationMeta };
