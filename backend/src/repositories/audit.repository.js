import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export function createAuditRepository({ getClient = getSupabaseAdmin } = {}) {
  return {
    async record({ adminId, teamId = null, action, previousValue = null, newValue = null, metadata = {} }) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('audit_logs')
        .insert({
          admin_id: adminId,
          team_id: teamId,
          action,
          previous_value: previousValue,
          new_value: newValue,
          metadata,
        })
        .select('*')
        .single();

      if (error) {
        throw new ApiError(500, 'Failed to write audit log');
      }
      return data;
    },

    async listAuditLogs({ page = 1, limit = 25, teamId = '' }) {
      const supabase = getClient();
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      let query = supabase
        .from('audit_logs')
        .select(
          `
          id, admin_id, team_id, action, previous_value, new_value, metadata, created_at,
          admin_profiles ( full_name, role ),
          teams ( team_id, team_name )
        `,
          { count: 'exact' }
        )
        .order('created_at', { ascending: false })
        .range(from, to);

      if (teamId) {
        query = query.eq('team_id', teamId);
      }

      const { data, error, count } = await query;
      if (error) {
        throw new ApiError(500, 'Failed to fetch audit logs');
      }

      const total = count || 0;
      const items = (data || []).map((row) => {
        const admin = Array.isArray(row.admin_profiles) ? row.admin_profiles[0] : row.admin_profiles;
        const team = Array.isArray(row.teams) ? row.teams[0] : row.teams;
        return {
          id: row.id,
          adminId: row.admin_id,
          adminName: admin?.full_name || 'System',
          teamUuid: row.team_id,
          teamId: team?.team_id || '',
          teamName: team?.team_name || '',
          action: row.action,
          previousValue: row.previous_value,
          newValue: row.new_value,
          metadata: row.metadata,
          createdAt: row.created_at,
        };
      });

      return {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    },
  };
}

export const auditRepository = createAuditRepository();
