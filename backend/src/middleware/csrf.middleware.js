import crypto from 'crypto';
import { env, isOriginAllowed } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { CSRF_COOKIE_NAME } from './auth.middleware.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createCsrfProtection(allowedOrigins = env.allowedOrigins) {
  return (req, _res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      return next();
    }

    // Only enforce CSRF on cookie-authenticated requests (Bearer tokens are not auto-sent by browsers)
    if (req.authMethod !== 'cookie') {
      return next();
    }

    const origin = req.headers.origin;
    if (origin && !isOriginAllowed(origin, allowedOrigins)) {
      return next(new ApiError(403, 'Forbidden: Cross-origin request blocked'));
    }

    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
    const headerToken = req.headers['x-csrf-token'];

    if (!cookieToken || !headerToken || !safeEqual(String(cookieToken), String(headerToken))) {
      return next(new ApiError(403, 'Forbidden: Invalid or missing CSRF token'));
    }

    return next();
  };
}

export const csrfProtection = createCsrfProtection();
