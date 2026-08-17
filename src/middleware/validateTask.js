const AppError = require('../utils/AppError');

const MAX_TITLE_LENGTH = 100;

function isPlainObject(val) {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function validateDueDate(dueDate) {
  if (dueDate === undefined || dueDate === null || dueDate === '') return null;
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'dueDate must be a valid date (e.g. ISO 8601 string)';
  }
  return null;
}

/**
 * Validates the payload for POST /api/tasks (creation).
 * title is required, must be a non-empty string, and <= 100 chars.
 */
function validateCreateTask(req, res, next) {
  const errors = [];
  const body = req.body;

  if (!isPlainObject(body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const { title, description, isCompleted, dueDate } = body;

  if (title === undefined || title === null || String(title).trim() === '') {
    errors.push('title is required');
  } else if (typeof title !== 'string') {
    errors.push('title must be a string');
  } else if (title.trim().length > MAX_TITLE_LENGTH) {
    errors.push(`title cannot exceed ${MAX_TITLE_LENGTH} characters`);
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
    errors.push('isCompleted must be a boolean');
  }

  const dueDateError = validateDueDate(dueDate);
  if (dueDateError) errors.push(dueDateError);

  if (errors.length > 0) {
    return next(new AppError(`Validation failed: ${errors.join('; ')}`, 400));
  }

  next();
}

/**
 * Validates the payload for PUT/PATCH /api/tasks/:id (update).
 * All fields are optional here (partial updates allowed), but any field
 * that IS present must satisfy the same rules as on creation.
 */
function validateUpdateTask(req, res, next) {
  const errors = [];
  const body = req.body;

  if (!isPlainObject(body) || Object.keys(body).length === 0) {
    return next(new AppError('Request body must be a non-empty JSON object', 400));
  }

  const { title, description, isCompleted, dueDate } = body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      errors.push('title must be a non-empty string');
    } else if (title.trim().length > MAX_TITLE_LENGTH) {
      errors.push(`title cannot exceed ${MAX_TITLE_LENGTH} characters`);
    }
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
    errors.push('isCompleted must be a boolean');
  }

  const dueDateError = validateDueDate(dueDate);
  if (dueDateError) errors.push(dueDateError);

  if (errors.length > 0) {
    return next(new AppError(`Validation failed: ${errors.join('; ')}`, 400));
  }

  next();
}

module.exports = { validateCreateTask, validateUpdateTask };
