/**
 * Wraps an async Express route handler so that any rejected promise
 * (thrown error) is automatically forwarded to next(), landing in the
 * global error-handling middleware instead of crashing the process.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
