import { ApiError } from '../utils/ApiError.js';

export function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'request',
    message: issue.message,
  }));
}

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      return next(new ApiError(422, 'Validation failed', formatZodErrors(parsed.error)));
    }
    req[source] = parsed.data;
    return next();
  };
}
