/**
 * taskController.js – Handles HTTP layer for task CRUD and filtering.
 */
const taskService = require('../services/taskService');
const { sendSuccess, paginationMeta } = require('../utils/responseFormatter');
const asyncWrapper = require('../utils/asyncWrapper');

/* ─── POST /api/v1/tasks ─────────────────────────────────────────────────── */
const createTask = asyncWrapper(async (req, res) => {
  const { title, description, status } = req.body;
  const task = await taskService.createTask({ title, description, status }, req.user.userId);

  sendSuccess(res, { statusCode: 201, message: 'Task created.', data: { task } });
});

/* ─── GET /api/v1/tasks ──────────────────────────────────────────────────── */
const getTasks = asyncWrapper(async (req, res) => {
  const { page = 1, limit = 10, search = '', status = '' } = req.query;

  const { tasks, total } = await taskService.getTasks(req.user.userId, {
    page: Number(page),
    limit: Number(limit),
    search,
    status,
  });

  sendSuccess(res, {
    data: tasks,
    meta: paginationMeta({ page, limit, total }),
  });
});

/* ─── GET /api/v1/tasks/:id ──────────────────────────────────────────────── */
const getTask = asyncWrapper(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user.userId);
  sendSuccess(res, { data: { task } });
});

/* ─── PUT /api/v1/tasks/:id ──────────────────────────────────────────────── */
const updateTask = asyncWrapper(async (req, res) => {
  const { title, description, status } = req.body;
  const task = await taskService.updateTask(req.params.id, req.user.userId, {
    title,
    description,
    status,
  });
  sendSuccess(res, { message: 'Task updated.', data: { task } });
});

/* ─── DELETE /api/v1/tasks/:id ───────────────────────────────────────────── */
const deleteTask = asyncWrapper(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user.userId);
  sendSuccess(res, { message: 'Task deleted.' });
});

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
