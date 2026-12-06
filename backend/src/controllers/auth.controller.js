import crypto from 'crypto';
import { env } from '../config/env.js';
import { getSupabaseAdmin, getSupabaseAnon } from '../config/supabase.js';
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from '../middleware/auth.middleware.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

function getCookieOptions({ httpOnly, maxAgeMs }) {
  const isCrossSiteProd = env.isProduction;
  return {
    httpOnly,
    secure: isCrossSiteProd,
    sameSite: isCrossSiteProd ? 'none' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

function setSessionCookies(res, { accessToken, refreshToken }) {
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions({ httpOnly: true, maxAgeMs: 60 * 60 * 1000 }));
  if (refreshToken) {
    res.cookie(
      REFRESH_COOKIE_NAME,
      refreshToken,
      getCookieOptions({ httpOnly: true, maxAgeMs: 7 * 24 * 60 * 60 * 1000 })
    );
  }
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCookieOptions({ httpOnly: false, maxAgeMs: 7 * 24 * 60 * 60 * 1000 }));
  return csrfToken;
}

function clearSessionCookies(res) {
  const baseOpts = {
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie(ACCESS_COOKIE_NAME, { ...baseOpts, httpOnly: true });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...baseOpts, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseOpts, httpOnly: false });
}

export function createAuthController({
  getAnonClient = getSupabaseAnon,
  getAdminClient = getSupabaseAdmin,
  frontendUrl = env.FRONTEND_URL,
} = {}) {
  async function loadActiveAdminProfile(userId) {
    const adminClient = getAdminClient();
    const { data, error } = await adminClient
      .from('admin_profiles')
      .select('id, full_name, role, is_active')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      throw new ApiError(403, 'Forbidden: Administrator access required');
    }
    if (!data.is_active) {
      throw new ApiError(403, 'Forbidden: Administrator account is inactive');
    }
    return data;
  }

  return {
    async adminEntry(req, res) {
      const accessToken = req.cookies?.[ACCESS_COOKIE_NAME];
      let isAuthorized = false;

      if (accessToken) {
        try {
          const adminClient = getAdminClient();
          const { data, error } = await adminClient.auth.getUser(accessToken);
          if (!error && data?.user?.id) {
            await loadActiveAdminProfile(data.user.id);
            isAuthorized = true;
          }
        } catch {
          isAuthorized = false;
        }
      }

      const targetRoute = isAuthorized ? '/admin/dashboard' : '/admin/login';
      const redirectUrl = `${frontendUrl.replace(/\/+$/, '')}${targetRoute}`;

      if (req.accepts(['html', 'json']) === 'json') {
        return sendSuccess(res, 200, 'Admin entry route resolved', {
          authenticated: isAuthorized,
          redirectUrl,
        });
      }

      return res.redirect(302, redirectUrl);
    },

    async login(req, res, next) {
      try {
        const { email, password } = req.body;
        const anonClient = getAnonClient();
        const { data, error } = await anonClient.auth.signInWithPassword({ email, password });

        if (error || !data?.session || !data?.user) {
          logger.warn('Failed admin login attempt', { email });
          return next(new ApiError(401, 'Invalid email or password'));
        }

        const profile = await loadActiveAdminProfile(data.user.id);
        const csrfToken = setSessionCookies(res, {
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
        });

        logger.info('Admin login succeeded', { adminId: profile.id, role: profile.role });

        return sendSuccess(res, 200, 'Admin login successful', {
          admin: {
            id: profile.id,
            email: data.user.email,
            fullName: profile.full_name,
            role: profile.role,
          },
          csrfToken,
          accessToken: data.session.access_token,
        });
      } catch (err) {
        return next(err);
      }
    },

    async refresh(req, res, next) {
      try {
        const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
        if (!refreshToken) {
          return next(new ApiError(401, 'Refresh token is missing'));
        }

        const anonClient = getAnonClient();
        const { data, error } = await anonClient.auth.refreshSession({
          refresh_token: refreshToken,
        });

        if (error || !data?.session || !data?.user) {
          clearSessionCookies(res);
          return next(new ApiError(401, 'Unable to refresh session. Please log in again.'));
        }

        const profile = await loadActiveAdminProfile(data.user.id);
        const csrfToken = setSessionCookies(res, {
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
        });

        return sendSuccess(res, 200, 'Session refreshed', {
          admin: {
            id: profile.id,
            email: data.user.email,
            fullName: profile.full_name,
            role: profile.role,
          },
          csrfToken,
          accessToken: data.session.access_token,
        });
      } catch (err) {
        return next(err);
      }
    },

    async logout(_req, res) {
      clearSessionCookies(res);
      return sendSuccess(res, 200, 'Logged out successfully');
    },

    async me(req, res) {
      const csrfToken = req.cookies?.[CSRF_COOKIE_NAME] || null;
      return sendSuccess(res, 200, 'Authenticated admin profile', {
        admin: {
          id: req.admin.id,
          email: req.admin.email,
          fullName: req.admin.fullName,
          role: req.admin.role,
        },
        csrfToken,
      });
    },
  };
}

export const authController = createAuthController();
