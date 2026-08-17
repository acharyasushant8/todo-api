/**
 * Operational error class. Anything thrown as an AppError is treated as a
 * "known" error (bad input, missing resource, etc.) and reported to the
 * client with the given status code and message. Anything else (programming
 * errors, DB drops, etc.) is treated as unexpected and masked as a 500.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
