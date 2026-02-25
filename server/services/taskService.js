/**
 * taskService.js – Business logic for task management.
 * Encrypts descriptions before persistence; decrypts before returning.
 */
const Task = require('../models/Task');
const { encrypt, decrypt } = require('../utils/encryption');
const CustomError = require('../utils/CustomError');

/**
 * Decrypt the description field on a task document (or plain object).
 * @param {object} task
 * @returns {object}
 */
const decryptTask = (task) => {
  const obj = task.toObject ? task.toObject() : { ...task };
  obj.description = decrypt(obj.description);
  return obj;
};

/**
 * Create a new task for the given user.
 */
const createTask = async ({ title, description = '', status = 'pending' }, userId) => {
  const task = await Task.create({
    title,
    description: encrypt(description),
    status,
    userId,
  });
  return decryptTask(task);
};

/**
 * Get paginated tasks for a user, with optional search and status filter.
 * @param {string} userId
 * @param {{ page, limit, search, status }} query
 */
const getTasks = async (userId, { page = 1, limit = 10, search = '', status = '' }) => {
  const filter = { userId, isDeleted: false };

  if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
    filter.status = status;
  }

  if (search) {
    // Case-insensitive regex search on indexed title field
    filter.title = { $regex: search, $options: 'i' };
  }

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    Task.countDocuments(filter),
  ]);

  const decrypted = tasks.map((t) => ({ ...t, description: decrypt(t.description) }));

  return { tasks: decrypted, total };
};

/**
 * Get a single task by id, ensuring ownership.
 */
const getTaskById = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, userId, isDeleted: false });
  if (!task) throw new CustomError('Task not found.', 404);
  return decryptTask(task);
};

/**
 * Update a task. Only the owner can update.
 */
const updateTask = async (taskId, userId, updates) => {
  const task = await Task.findOne({ _id: taskId, userId, isDeleted: false });
  if (!task) throw new CustomError('Task not found.', 404);

  if (updates.title !== undefined) task.title = updates.title;
  if (updates.status !== undefined) task.status = updates.status;
  if (updates.description !== undefined) task.description = encrypt(updates.description);

  await task.save();
  return decryptTask(task);
};

/**
 * Soft-delete a task.
 */
const deleteTask = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, userId, isDeleted: false });
  if (!task) throw new CustomError('Task not found.', 404);

  task.isDeleted = true;
  task.deletedAt = new Date();
  await task.save();
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
