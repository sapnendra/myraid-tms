/**
 * validate.js – express-validator result checker middleware.
 * Attach this after any chain of validation rules.
 */
const { validationResult } = require('express-validator');
const { sendError } = require('../utils/responseFormatter');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, { statusCode: 422, message: 'Validation failed.', errors: formatted });
  }
  next();
};

module.exports = validate;
