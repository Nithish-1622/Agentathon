import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export function createProblemStatementRepository({ getClient = getSupabaseAdmin } = {}) {
  return {
    async listActive(eventId = null) {
      const supabase = getClient();
      let query = supabase
        .from('problem_statements')
        .select('id, event_id, title, description, is_active, display_order')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (eventId) {
        query = query.eq('event_id', eventId);
      }

      const { data, error } = await query;
      if (error) {
        throw new ApiError(500, 'Failed to fetch problem statements');
      }

      const items = data || [];
      if (items.length === 0) return [];

      const counts = await Promise.all(
        items.map(async (ps) => {
          const { count, error: countErr } = await supabase
            .from('project_submissions')
            .select('id', { count: 'exact', head: true })
            .eq('problem_statement_id', ps.id);

          if (countErr) {
            throw new ApiError(500, 'Failed to count registered teams for problem statements');
          }
          return Number(count || 0);
        })
      );

      return items.map((ps, idx) => ({
        ...ps,
        registeredCount: counts[idx],
      }));
    },

    async findActiveById(problemStatementId, eventId) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('problem_statements')
        .select('id, event_id, title, is_active')
        .eq('id', problemStatementId)
        .eq('event_id', eventId)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to verify problem statement');
      }
      return data;
    },
  };
}

export const problemStatementRepository = createProblemStatementRepository();
