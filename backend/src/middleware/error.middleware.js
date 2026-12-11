import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { formatZodErrors } from './validation.middleware.js';

function mapDatabaseError(err) {
  const msg = String(err?.message || '');
  const code = String(err?.code || '');

  if (msg.includes('DUPLICATE_EMAIL') || (code === '23505' && msg.includes('team_lead_email'))) {
    return new ApiError(409, 'A team is already registered with this team leader email address.', [
      { field: 'teamLeadEmail', message: 'This team leader email has already been used for registration' },
    ]);
  }
  if (msg.includes('DUPLICATE_TEAM_NAME') || (code === '23505' && msg.includes('team_name'))) {
    return new ApiError(409, 'A team with this name is already registered. Please choose another name.', [
      { field: 'teamName', message: 'This team name is already taken. Please choose a different name.' },
    ]);
  }
  if (msg.includes('TERMINAL_STATUS_CONFLICT') || msg.includes('DUPLICATE_PAYMENT_DECISION')) {
    return new ApiError(409, msg.replace(/^[A-Z_]+:\s*/, ''));
  }
  if (
    msg.includes('PAYMENT_NOT_VERIFIED') ||
    msg.includes('EVENT_CLOSED') ||
    msg.includes('DEADLINE_PASSED') ||
    msg.includes('INVALID_TEAM_SIZE') ||
    msg.includes('INVALID_PROBLEM_STATEMENT') ||
    msg.includes('REJECTION_REASON_REQUIRED') ||
    msg.includes('INVALID_PAYMENT_STATUS')
  ) {
    return new ApiError(422, msg.replace(/^[A-Z_]+:\s*/, ''));
  }
  if (msg.includes('TEAM_NOT_FOUND') || msg.includes('EVENT_NOT_FOUND') || code === 'P0002') {
    return new ApiError(404, msg.replace(/^[A-Z_]+:\s*/, ''));
  }
  return null;
}

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (err instanceof ZodError) {
    return sendError(res, 422, 'Validation failed', formatZodErrors(err));
  }

  const mappedDbError = mapDatabaseError(err);
  if (mappedDbError) {
    return sendError(res, mappedDbError.statusCode, mappedDbError.message, mappedDbError.errors);
  }

  if (err?.type === 'entity.too.large') {
    return sendError(res, 413, 'Request payload is too large');
  }

  if (err?.message === 'Not allowed by CORS') {
    return sendError(res, 403, 'Origin not allowed by CORS');
  }

  logger.error('Unhandled API error', {
    method: req.method,
    path: req.originalUrl,
    error: err,
  });

  return sendError(res, 500, 'An unexpected internal server error occurred');
}
