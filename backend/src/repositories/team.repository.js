import { getSupabaseAdmin } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { normalizeTeamName } from '../utils/bloomFilter.js';

export function createTeamRepository({ getClient = getSupabaseAdmin } = {}) {
  return {
    async findByLeadEmail(eventId, normalizedEmail) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('teams')
        .select('id, team_id')
        .eq('event_id', eventId)
        .eq('team_lead_email', normalizedEmail)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to check existing registrations');
      }
      return data;
    },

    async listTeamNames(eventId) {
      const supabase = getClient();
      const pageSize = 1000;
      const names = [];
      let from = 0;

      while (true) {
        const { data, error } = await supabase
          .from('teams')
          .select('team_name')
          .eq('event_id', eventId)
          .range(from, from + pageSize - 1);

        if (error) {
          throw new ApiError(500, 'Failed to load registered team names');
        }
        const batch = data || [];
        for (const row of batch) {
          if (row.team_name) names.push(row.team_name);
        }
        if (batch.length < pageSize) break;
        from += pageSize;
      }

      return names;
    },

    async findByTeamName(eventId, rawTeamName) {
      const normalized = normalizeTeamName(rawTeamName);
      if (!normalized) return null;
      const supabase = getClient();
      const pattern = normalized.replace(/[\\%_]/g, '\\$&').replace(/\s+/g, '%');
      const { data, error } = await supabase
        .from('teams')
        .select('id, team_id, team_name')
        .eq('event_id', eventId)
        .ilike('team_name', pattern)
        .limit(50);

      if (error) {
        throw new ApiError(500, 'Failed to check team name availability');
      }
      return (data || []).find((row) => normalizeTeamName(row.team_name) === normalized) || null;
    },

    async findByIdempotencyKey(idempotencyKey) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('teams')
        .select(
          `
          id,
          team_id,
          status,
          payment_status,
          team_name,
          team_lead_email,
          project_submissions (
            project_name
          )
        `
        )
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to verify submission idempotency');
      }
      if (!data) return null;
      const proj = Array.isArray(data.project_submissions)
        ? data.project_submissions[0]
        : data.project_submissions;
      return {
        id: data.id,
        teamId: data.team_id,
        status: data.status,
        paymentStatus: data.payment_status,
        teamName: data.team_name,
        projectName: proj?.project_name || '',
        teamLeadEmail: data.team_lead_email,
      };
    },

    async registerSubmissionTransactional(params) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('register_team_submission', {
        p_internal_team_uuid: params.internalTeamUuid,
        p_event_id: params.eventId,
        p_team_name: params.teamName,
        p_team_lead_name: params.teamLeadName,
        p_team_lead_email: params.teamLeadEmail,
        p_team_lead_phone: params.teamLeadPhone,
        p_alternate_mobile_number: params.alternateMobileNumber,
        p_college_name: params.collegeName,
        p_team_head_department: params.teamHeadDepartment,
        p_member_names: params.memberNames,
        p_problem_statement_id: params.problemStatementId,
        p_project_name: params.projectName,
        p_project_summary: params.projectSummary,
        p_github_repo_url: params.githubRepoUrl,
        p_demo_video_url: params.demoVideoUrl,
        p_live_demo_url: params.liveDemoUrl,
        p_payment_screenshot_path: params.paymentScreenshotPath,
        p_payment_screenshot_size: params.paymentScreenshotSize,
        p_payment_screenshots: params.paymentScreenshots || [],
        p_ppt_pdf_path: params.pptPdfPath,
        p_ppt_pdf_size: params.pptPdfSize,
        p_idempotency_key: params.idempotencyKey,
      });

      if (error) {
        throw error;
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (!row) {
        throw new ApiError(500, 'Registration transaction returned no data');
      }
      return {
        id: row.id,
        teamId: row.team_id,
        status: row.status,
        paymentStatus: row.payment_status,
        teamName: row.team_name,
        projectName: row.project_name,
        teamLeadEmail: row.team_lead_email,
        isIdempotentReplay: Boolean(row.is_idempotent_replay),
      };
    },

    async getDashboardStats(eventId = null) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('get_admin_dashboard_stats', {
        p_event_id: eventId,
      });

      if (error) {
        throw new ApiError(500, 'Failed to load dashboard statistics');
      }
      return data;
    },

    async listTeams({
      page = 1,
      limit = 15,
      search = '',
      problemStatementId = '',
      status = '',
      paymentStatus = '',
      sortOrder = 'desc',
    }) {
      const supabase = getClient();
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      const selectStr = problemStatementId
        ? `
          id, team_id, team_name, team_lead_name, team_lead_email, team_lead_phone,
          alternate_mobile_number, college_name, team_head_department, team_size, status, payment_status, created_at,
          project_submissions!inner (
            project_name,
            problem_statement_id,
            problem_statements (
              id,
              title
            )
          )
        `
        : `
          id, team_id, team_name, team_lead_name, team_lead_email, team_lead_phone,
          alternate_mobile_number, college_name, team_head_department, team_size, status, payment_status, created_at,
          project_submissions (
            project_name,
            problem_statement_id,
            problem_statements (
              id,
              title
            )
          )
        `;

      let query = supabase
        .from('teams')
        .select(selectStr, { count: 'exact' })
        .order('created_at', { ascending: sortOrder === 'asc' })
        .range(from, to);

      if (status) {
        query = query.eq('status', status);
      }
      if (paymentStatus) {
        query = query.eq('payment_status', paymentStatus);
      }
      if (problemStatementId) {
        query = query.eq('project_submissions.problem_statement_id', problemStatementId);
      }
      if (search) {
        const safeSearch = search.replace(/[%_,()]/g, '').trim();
        if (safeSearch) {
          query = query.or(
            `team_id.ilike.%${safeSearch}%,team_name.ilike.%${safeSearch}%,team_lead_email.ilike.%${safeSearch}%,college_name.ilike.%${safeSearch}%,team_head_department.ilike.%${safeSearch}%`
          );
        }
      }

      const { data, error, count } = await query;
      if (error) {
        throw new ApiError(500, 'Failed to fetch teams');
      }

      const items = (data || []).map((row) => {
        const submission = Array.isArray(row.project_submissions)
          ? row.project_submissions[0]
          : row.project_submissions;
        const ps = submission?.problem_statements;
        const psObj = Array.isArray(ps) ? ps[0] : ps;
        return {
          id: row.id,
          teamId: row.team_id,
          teamName: row.team_name,
          teamLeadName: row.team_lead_name,
          teamLeadEmail: row.team_lead_email,
          teamLeadPhone: row.team_lead_phone,
          alternateMobileNumber: row.alternate_mobile_number,
          collegeName: row.college_name,
          teamHeadDepartment: row.team_head_department || '',
          teamSize: row.team_size,
          status: row.status,
          paymentStatus: row.payment_status,
          projectName: submission?.project_name || '',
          problemStatementId: submission?.problem_statement_id || '',
          problemStatementTitle: psObj?.title || '',
          submittedAt: row.created_at,
        };
      });

      const total = count || 0;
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

    async listTeamsForExport(filters = {}) {
      const supabase = getClient();
      const selectStr = filters.problemStatementId
        ? `
          id, team_id, team_name, team_lead_name, team_lead_email, team_lead_phone,
          alternate_mobile_number, college_name, team_head_department, team_size, status, payment_status,
          rejection_reason, reviewed_at, created_at,
          team_members ( member_name, member_order ),
          project_submissions!inner (
            project_name, project_summary, github_repo_url, demo_video_url, live_demo_url,
            problem_statement_id,
            problem_statements ( title )
          )
        `
        : `
          id, team_id, team_name, team_lead_name, team_lead_email, team_lead_phone,
          alternate_mobile_number, college_name, team_head_department, team_size, status, payment_status,
          rejection_reason, reviewed_at, created_at,
          team_members ( member_name, member_order ),
          project_submissions (
            project_name, project_summary, github_repo_url, demo_video_url, live_demo_url,
            problem_statement_id,
            problem_statements ( title )
          )
        `;

      let query = supabase
        .from('teams')
        .select(selectStr)
        .order('created_at', { ascending: filters.sortOrder === 'asc' });

      if (filters.status) query = query.eq('status', filters.status);
      if (filters.paymentStatus) query = query.eq('payment_status', filters.paymentStatus);
      if (filters.problemStatementId) {
        query = query.eq('project_submissions.problem_statement_id', filters.problemStatementId);
      }
      if (filters.search) {
        const safeSearch = filters.search.replace(/[%_,()]/g, '').trim();
        if (safeSearch) {
          query = query.or(
            `team_id.ilike.%${safeSearch}%,team_name.ilike.%${safeSearch}%,team_lead_email.ilike.%${safeSearch}%,college_name.ilike.%${safeSearch}%,team_head_department.ilike.%${safeSearch}%`
          );
        }
      }

      const { data, error } = await query;
      if (error) {
        throw new ApiError(500, 'Failed to export teams');
      }
      return data || [];
    },

    async getTeamDetailsById(teamUuid) {
      const supabase = getClient();
      const { data, error } = await supabase
        .from('teams')
        .select(
          `
          *,
          team_members ( id, member_name, member_order ),
          project_submissions (
            *,
            problem_statements ( id, title, description )
          ),
          reviewer:admin_profiles!teams_reviewed_by_fkey ( id, full_name, role )
        `
        )
        .eq('id', teamUuid)
        .maybeSingle();

      if (error) {
        throw new ApiError(500, 'Failed to fetch team details');
      }
      if (!data) {
        throw new ApiError(404, 'Team not found');
      }

      const members = Array.isArray(data.team_members)
        ? [...data.team_members].sort((a, b) => a.member_order - b.member_order)
        : [];
      const submission = Array.isArray(data.project_submissions)
        ? data.project_submissions[0]
        : data.project_submissions;
      const ps = submission?.problem_statements;
      const psObj = Array.isArray(ps) ? ps[0] : ps;
      const reviewer = Array.isArray(data.reviewer) ? data.reviewer[0] : data.reviewer;

      return {
        id: data.id,
        teamId: data.team_id,
        eventId: data.event_id,
        teamName: data.team_name,
        teamLeadName: data.team_lead_name,
        teamLeadEmail: data.team_lead_email,
        teamLeadPhone: data.team_lead_phone,
        alternateMobileNumber: data.alternate_mobile_number,
        collegeName: data.college_name,
        teamHeadDepartment: data.team_head_department || '',
        teamSize: data.team_size,
        status: data.status,
        paymentStatus: data.payment_status,
        reviewedBy: reviewer
          ? { id: reviewer.id, fullName: reviewer.full_name, role: reviewer.role }
          : null,
        reviewedAt: data.reviewed_at,
        rejectionReason: data.rejection_reason,
        adminNotes: data.admin_notes,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        members: members.map((m) => ({
          id: m.id,
          name: m.member_name,
          order: m.member_order,
        })),
        project: submission
          ? {
              id: submission.id,
              problemStatementId: submission.problem_statement_id,
              problemStatementTitle: psObj?.title || '',
              problemStatementDescription: psObj?.description || '',
              projectName: submission.project_name,
              projectSummary: submission.project_summary,
              githubRepoUrl: submission.github_repo_url,
              demoVideoUrl: submission.demo_video_url,
              liveDemoUrl: submission.live_demo_url,
              paymentScreenshotPath: submission.payment_screenshot_path,
              paymentScreenshotSize: submission.payment_screenshot_size,
              paymentScreenshots:
                Array.isArray(submission.payment_screenshots) &&
                submission.payment_screenshots.length > 0
                  ? submission.payment_screenshots
                  : submission.payment_screenshot_path
                    ? [
                        {
                          memberName: data.team_lead_name,
                          isLead: true,
                          memberOrder: 0,
                          path: submission.payment_screenshot_path,
                          size: submission.payment_screenshot_size,
                        },
                      ]
                    : [],
              pptPdfPath: submission.ppt_pdf_path,
              pptPdfSize: submission.ppt_pdf_size,
              submittedAt: submission.submitted_at,
            }
          : null,
      };
    },

    async updatePaymentStatus({ teamUuid, adminId, newPaymentStatus, notes, metadata }) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('admin_update_payment_status', {
        p_team_uuid: teamUuid,
        p_admin_id: adminId,
        p_new_payment_status: newPaymentStatus,
        p_notes: notes || null,
        p_metadata: metadata || {},
      });
      if (error) throw error;
      return data;
    },

    async approveTeam({ teamUuid, adminId, notes, metadata }) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('admin_approve_team', {
        p_team_uuid: teamUuid,
        p_admin_id: adminId,
        p_notes: notes || null,
        p_metadata: metadata || {},
      });
      if (error) throw error;
      return data;
    },

    async rejectTeam({ teamUuid, adminId, rejectionReason, notes, metadata }) {
      const supabase = getClient();
      const { data, error } = await supabase.rpc('admin_reject_team', {
        p_team_uuid: teamUuid,
        p_admin_id: adminId,
        p_rejection_reason: rejectionReason,
        p_notes: notes || null,
        p_metadata: metadata || {},
      });
      if (error) throw error;
      return data;
    },

    async updateAdminNotes({ teamUuid, adminNotes }) {
      const supabase = getClient();
      const { data: existing, error: fetchErr } = await supabase
        .from('teams')
        .select('id, admin_notes')
        .eq('id', teamUuid)
        .maybeSingle();

      if (fetchErr) throw new ApiError(500, 'Failed to load team');
      if (!existing) throw new ApiError(404, 'Team not found');

      const { data, error } = await supabase
        .from('teams')
        .update({ admin_notes: adminNotes })
        .eq('id', teamUuid)
        .select('id, team_id, admin_notes, updated_at')
        .single();

      if (error) throw new ApiError(500, 'Failed to update admin notes');
      return {
        previousNotes: existing.admin_notes,
        updated: data,
      };
    },

    async findTeamsByIds(teamUuids) {
      if (!Array.isArray(teamUuids) || teamUuids.length === 0) return [];
      const supabase = getClient();
      const { data, error } = await supabase
        .from('teams')
        .select(
          `
          id, team_id, team_name, team_lead_name, team_lead_email, status,
          project_submissions (
            project_name
          )
        `
        )
        .in('id', teamUuids);

      if (error) {
        throw new ApiError(500, 'Failed to fetch selected teams');
      }

      return (data || []).map((row) => {
        const submission = Array.isArray(row.project_submissions)
          ? row.project_submissions[0]
          : row.project_submissions;
        return {
          id: row.id,
          teamId: row.team_id,
          teamName: row.team_name,
          teamLeadName: row.team_lead_name,
          teamLeadEmail: row.team_lead_email,
          status: row.status,
          projectName: submission?.project_name || '',
        };
      });
    },
  };
}

export const teamRepository = createTeamRepository();
