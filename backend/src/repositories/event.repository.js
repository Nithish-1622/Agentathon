import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export function createEventRepository({ getClient = getSupabaseAdmin } = {}) {
  return {
    async getActiveEvent() {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to load event configuration');
      }
      if (!data) {
        throw new ApiError(404, 'Event configuration not found');
      }
      return data;
    },
  };
}

export const eventRepository = createEventRepository();
