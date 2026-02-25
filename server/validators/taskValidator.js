/**
 * taskValidator.js – Validation rules for task routes.
 */
const { body, query } = require('express-validator');

const VALID_STATUSES = ['pending', 'in-progress', 'completed'];

const createTaskRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required.')
    .isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters.'),

  body('description')
    .optional()
    .isString().withMessage('Description must be a string.')
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters.'),

  body('status')
    .optional()
    .isIn(VALID_STATUSES).withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}.`),
];

const updateTaskRules = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters.'),

  body('description')
    .optional()
    .isString().withMessage('Description must be a string.')
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters.'),

  body('status')
    .optional()
    .isIn(VALID_STATUSES).withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}.`),
];

const listTaskRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer.')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100.')
    .toInt(),

  query('status')
    .optional()
    .isIn([...VALID_STATUSES, '']).withMessage(`Invalid status filter.`),

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 }).withMessage('Search query too long.'),
];

module.exports = { createTaskRules, updateTaskRules, listTaskRules };
