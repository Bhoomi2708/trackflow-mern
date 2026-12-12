/**
 * Custom HTTP error class so controllers can attach explicit status codes
 * and validation details before passing errors to Express error middleware.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Catch requests to undefined API routes and forward a structured 404 error.
 */
export function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized Express error handler.
 * Normalizes Mongoose validation/cast errors, invalid JSON payloads, and
 * custom ApiErrors into a consistent JSON shape.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON in request body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload in request body",
      errors: [],
    });
  }

  // Invalid MongoDB ObjectId (e.g. /api/tasks/not-an-id)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || "identifier"} format`,
      errors: [],
    });
  }

  // Mongoose schema validation failures
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError && process.env.NODE_ENV !== "test") {
    console.error("[ServerError]", err);
  }

  return res.status(statusCode).json({
    success: false,
    message: isServerError ? "Internal server error" : err.message,
    errors: err.details || [],
  });
}
