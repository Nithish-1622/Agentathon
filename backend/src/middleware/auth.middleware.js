import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export const ACCESS_COOKIE_NAME = 'agentathon_access_token';
export const REFRESH_COOKIE_NAME = 'agentathon_refresh_token';
export const CSRF_COOKIE_NAME = 'agentathon_csrf_token';

export function extractAuthToken(req) {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME];
  if (cookieToken && typeof cookieToken === 'string') {
    return { token: cookieToken, method: 'cookie' };
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      return { token, method: 'bearer' };
    }
  }

  return { token: null, method: null };
}

export function createRequireAuth({ verifyToken } = {}) {
  const resolveUser =
    verifyToken ||
    (async (token) => {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) {
        return null;
      }
      return data.user;
    });

  return async (req, _res, next) => {
    try {
      const { token, method } = extractAuthToken(req);
      if (!token) {
        return next(new ApiError(401, 'Authentication required'));
      }

      const user = await resolveUser(token);
      if (!user) {
        return next(new ApiError(401, 'Invalid or expired authentication session'));
      }

      req.authUser = user;
      req.authMethod = method;
      req.accessToken = token;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export const requireAuth = createRequireAuth();
