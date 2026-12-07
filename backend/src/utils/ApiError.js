export class ApiError extends Error {
  constructor(statusCode, message, errors = [], code = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [];
    this.code = code;
    Error.captureStackTrace?.(this, ApiError);
  }
}
