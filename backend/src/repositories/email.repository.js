import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export function createEmailRepository({ getClient = getSupabaseAdmin } = {}) {
  return {
    async claimPendingEmails(batchSize = 10, maxRetries = 3) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('claim_pending_emails', {
        p_batch_size: batchSize,
        p_max_retries: maxRetries,
      });

      if (error) {
        throw new ApiError(500, 'Failed to claim pending emails');
      }
      return data || [];
    },

    async markSent(emailId) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('email_logs')
        .update({
          status: 'SENT',
          sent_at: new Date().toISOString(),
          last_error: null,
        })
        .eq('id', emailId)
        .select('*')
        .single();

      if (error) {
        throw new ApiError(500, 'Failed to mark email as sent');
      }
      return data;
    },

    async markRetryOrFailed(emailId, { shouldFailPermanently, nextRetryAt, lastError }) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('email_logs')
        .update({
          status: shouldFailPermanently ? 'FAILED' : 'QUEUED',
          next_retry_at: nextRetryAt || new Date().toISOString(),
          last_error: String(lastError || 'Unknown SMTP error').slice(0, 1000),
        })
        .eq('id', emailId)
        .select('*')
        .single();

      if (error) {
        throw new ApiError(500, 'Failed to update email retry status');
      }
      return data;
    },

    async listEmailLogs({ page = 1, limit = 20, status = '', emailType = '' }) {
      const supabase = getClient();
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      let query = supabase
        .from('email_logs')
        .select(
          `
          id, team_id, recipient_email, email_type, subject, status,
          attempt_count, next_retry_at, last_error, sent_at, created_at, updated_at,
          teams ( team_id, team_name )
        `,
          { count: 'exact' }
        )
        .order('created_at', { ascending: false })
        .range(from, to);

      if (status) query = query.eq('status', status);
      if (emailType) query = query.eq('email_type', emailType);

      const { data, error, count } = await query;
      if (error) {
        throw new ApiError(500, 'Failed to fetch email logs');
      }

      const total = count || 0;
      const items = (data || []).map((row) => {
        const t = Array.isArray(row.teams) ? row.teams[0] : row.teams;
        return {
          id: row.id,
          teamUuid: row.team_id,
          teamId: t?.team_id || '',
          teamName: t?.team_name || '',
          recipientEmail: row.recipient_email,
          emailType: row.email_type,
          subject: row.subject,
          status: row.status,
          attemptCount: row.attempt_count,
          nextRetryAt: row.next_retry_at,
          lastError: row.last_error,
          sentAt: row.sent_at,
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

    async findById(emailId) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('email_logs')
        .select('*')
        .eq('id', emailId)
        .maybeSingle();

      if (error) throw new ApiError(500, 'Failed to fetch email log');
      if (!data) throw new ApiError(404, 'Email log entry not found');
      return data;
    },

    async resetForManualRetry(emailId) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('email_logs')
        .update({
          status: 'QUEUED',
          attempt_count: 0,
          next_retry_at: new Date().toISOString(),
          last_error: null,
        })
        .eq('id', emailId)
        .select('*')
        .single();

      if (error) throw new ApiError(500, 'Failed to requeue email');
      return data;
    },

    async enqueueEmails(entries) {
      if (!Array.isArray(entries) || entries.length === 0) return [];
      const supabase = getClient();
      const { data, error } = await supabase
        .from('email_logs')
        .insert(
          entries.map((entry) => ({
            team_id: entry.teamId,
            recipient_email: entry.recipientEmail,
            email_type: entry.emailType,
            subject: entry.subject,
            payload: entry.payload || {},
            status: 'QUEUED',
            idempotency_key: entry.idempotencyKey,
          }))
        )
        .select('*');

      if (error) {
        throw new ApiError(500, 'Failed to queue email notifications');
      }
      return data || [];
    },
  };
}

export const emailRepository = createEmailRepository();
