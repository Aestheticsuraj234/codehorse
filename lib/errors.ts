/**
 * Custom error classes for better error handling and type safety
 */

/**
 * Base application error class
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Authentication error - user is not authenticated
 */
export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication required") {
    super(message, "AUTH_REQUIRED", 401);
  }
}

/**
 * Authorization error - user doesn't have permission
 */
export class AuthorizationError extends AppError {
  constructor(message: string = "Insufficient permissions") {
    super(message, "AUTHORIZATION_REQUIRED", 403);
  }
}

/**
 * Validation error - input validation failed
 */
export class ValidationError extends AppError {
  constructor(message: string, public readonly fields?: Record<string, string>) {
    super(message, "VALIDATION_ERROR", 400);
  }
}

/**
 * Not found error - resource not found
 */
export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, "NOT_FOUND", 404);
  }
}

/**
 * Rate limit error - too many requests
 */
export class RateLimitError extends AppError {
  constructor(message: string = "Rate limit exceeded") {
    super(message, "RATE_LIMIT_EXCEEDED", 429);
  }
}

/**
 * External service error - error from external API
 */
export class ExternalServiceError extends AppError {
  constructor(
    message: string,
    public readonly service: string,
    statusCode: number = 502
  ) {
    super(message, "EXTERNAL_SERVICE_ERROR", statusCode);
  }
}

/**
 * Database error - database operation failed
 */
export class DatabaseError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, "DATABASE_ERROR", 500, cause);
  }
}

/**
 * Configuration error - missing or invalid configuration
 */
export class ConfigurationError extends AppError {
  constructor(message: string) {
    super(message, "CONFIGURATION_ERROR", 500);
  }
}

/**
 * Helper function to safely extract error message
 * @param {unknown} error - The error object
 * @returns {string} Error message
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unknown error occurred";
}

/**
 * Helper function to check if error is an AppError
 * @param {unknown} error - The error object
 * @returns {boolean} True if error is an AppError instance
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
