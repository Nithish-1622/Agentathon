import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export function createRequireAdmin({ getAdminProfile } = {}) {
  const fetchAdminProfile =
    getAdminProfile ||
    (async (userId) => {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('admin_profiles')
        .select('id, full_name, role, is_active')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to verify administrator profile');
      }
      return data;
    });

  return async (req, _res, next) => {
    try {
      if (!req.authUser?.id) {
        return next(new ApiError(401, 'Authentication required'));
      }

      const profile = await fetchAdminProfile(req.authUser.id);
      if (!profile) {
        return next(new ApiError(403, 'Forbidden: Administrator access required'));
      }

      if (!profile.is_active) {
        return next(new ApiError(403, 'Forbidden: Administrator account is inactive'));
      }

      req.admin = {
        id: profile.id,
        email: req.authUser.email || '',
        fullName: profile.full_name,
        role: profile.role,
        isActive: profile.is_active,
      };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export const requireAdmin = createRequireAdmin();
