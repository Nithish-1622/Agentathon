export function sendSuccess(res, statusCode, message, data = undefined) {
  const payload = {
    success: true,
    message,
  };
  if (data !== undefined) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(res, statusCode, message, errors = undefined) {
  const payload = {
    success: false,
    message,
  };
  if (Array.isArray(errors) && errors.length > 0) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}
