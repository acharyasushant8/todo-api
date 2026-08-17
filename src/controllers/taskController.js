const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /api/tasks
 * Creates a new task. Body validated upstream by validateCreateTask.
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, isCompleted, dueDate } = req.body;

  const task = await Task.create({
    title: title.trim(),
    description,
    isCompleted,
    dueDate: dueDate || null,
  });

  res.status(201).json({
    success: true,
    data: task,
  });
});

/**
 * GET /api/tasks
 * Returns all tasks, optionally filtered by ?completed=true|false
 * and/or a case-insensitive ?search= substring match on the title.
 */
const getAllTasks = asyncHandler(async (req, res) => {
  const filter = {};
  const { completed, search } = req.query;

  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      throw new AppError('Query parameter "completed" must be "true" or "false"', 400);
    }
    filter.isCompleted = completed === 'true';
  }

  if (search) {
    filter.title = { $regex: String(search), $options: 'i' };
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

/**
 * GET /api/tasks/:id
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError(`Task not found with id: ${req.params.id}`, 404);
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

/**
 * PUT/PATCH /api/tasks/:id
 * Body validated upstream by validateUpdateTask.
 */
const updateTask = asyncHandler(async (req, res) => {
  const allowedFields = ['title', 'description', 'isCompleted', 'dueDate'];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = field === 'title' ? req.body[field].trim() : req.body[field];
    }
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true, // return the updated document
    runValidators: true, // enforce schema rules (e.g. maxlength) on update
  });

  if (!task) {
    throw new AppError(`Task not found with id: ${req.params.id}`, 404);
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

/**
 * DELETE /api/tasks/:id
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    throw new AppError(`Task not found with id: ${req.params.id}`, 404);
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: task,
  });
});

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
