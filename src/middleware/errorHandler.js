const AppError = require('../utils/AppError');

/**
 * Handles unknown routes (no matching endpoint at all).
 */
function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Translates known Mongoose errors into clean operational AppErrors so the
 * global handler can respond with an appropriate status code and message
 * instead of leaking driver-level details.
 */
function normalizeError(err) {
  // Invalid ObjectId passed as :id -> treat as "not found" rather than a 500
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return new AppError(`Resource not found for id: ${err.value}`, 404);
  }

  // Mongoose schema validation errors -> 400
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return new AppError(`Validation failed: ${messages.join('; ')}`, 400);
  }

  // Duplicate key error -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    return new AppError(`Duplicate value for field: ${field}`, 409);
  }

  return err;
}

/**
 * Central error-handling middleware. Must be registered LAST, after all
 * routes and other middleware. Any error passed to next(err) anywhere in
 * the app (or thrown inside an asyncHandler-wrapped route) lands here.
 *
 * Known/operational errors (AppError instances, or errors normalized into
 * one) are returned with their intended status code and a clean message.
 * Anything else (unexpected crashes, DB drops, programming bugs) is logged
 * server-side and reported to the client as a generic 500, never leaking
 * stack traces or internal details.
 */
// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  const normalized = normalizeError(err);

  const statusCode = normalized.isOperational && normalized.statusCode
    ? normalized.statusCode
    : 500;

  const message = normalized.isOperational
    ? normalized.message
    : 'Internal Server Error';

  // Always log the full error server-side for debugging.
  console.error(`[error] ${req.method} ${req.originalUrl} ->`, err);

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message,
  });
}

module.exports = { notFoundHandler, globalErrorHandler };
