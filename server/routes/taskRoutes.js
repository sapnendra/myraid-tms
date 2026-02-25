/**
 * taskRoutes.js – CRUD endpoints for tasks.
 * All routes require authentication.
 */
const router = require('express').Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createTaskRules, updateTaskRules, listTaskRules } = require('../validators/taskValidator');

router.use(authenticate); // Protect all task routes

router.route('/')
  .get(listTaskRules, validate, taskController.getTasks)
  .post(createTaskRules, validate, taskController.createTask);

router.route('/:id')
  .get(taskController.getTask)
  .put(updateTaskRules, validate, taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
