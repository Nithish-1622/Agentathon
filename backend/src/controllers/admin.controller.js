import { teamService, paymentService, auditService } from '../services/team.service.js';
import { storageService } from '../services/storage.service.js';
import { emailService } from '../services/email.service.js';
import { emailWorker } from '../workers/email.worker.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { toCsv } from '../utils/csv.js';

function getRequestMetadata(req) {
  return {
    ip: req.ip || '',
    userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
  };
}

export function createAdminController({
  teams = teamService,
  payments = paymentService,
  storage = storageService,
  emails = emailService,
  audits = auditService,
  worker = emailWorker,
} = {}) {
  return {
    async getDashboard(_req, res, next) {
      try {
        const stats = await teams.getDashboardStats();
        return sendSuccess(res, 200, 'Dashboard statistics fetched successfully', stats);
      } catch (err) {
        return next(err);
      }
    },

    async listTeams(req, res, next) {
      try {
        const result = await teams.listTeams(req.query);
        return sendSuccess(res, 200, 'Teams fetched successfully', result);
      } catch (err) {
        return next(err);
      }
    },

    async exportTeamsCsv(req, res, next) {
      try {
        const rows = await teams.listTeamsForExport(req.query);
        const csvContent = toCsv(
          [
            { label: 'Team ID', get: (r) => r.team_id },
            { label: 'Team Name', get: (r) => r.team_name },
            { label: 'Team Lead Name', get: (r) => r.team_lead_name },
            { label: 'Team Lead Email', get: (r) => r.team_lead_email },
            { label: 'Primary Phone', get: (r) => r.team_lead_phone },
            { label: 'Alternate Phone', get: (r) => r.alternate_mobile_number },
            { label: 'College Name', get: (r) => r.college_name },
            { label: 'Team Head Department', get: (r) => r.team_head_department || '' },
            { label: 'Team Size', get: (r) => r.team_size },
            {
              label: 'Team Members',
              get: (r) =>
                (Array.isArray(r.team_members) ? [...r.team_members] : [])
                  .sort((a, b) => a.member_order - b.member_order)
                  .map((m) => m.member_name)
                  .join('; '),
            },
            {
              label: 'Problem Statement',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                const ps = Array.isArray(sub?.problem_statements)
                  ? sub.problem_statements[0]
                  : sub?.problem_statements;
                return ps?.title || '';
              },
            },
            {
              label: 'Project Name',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                return sub?.project_name || '';
              },
            },
            {
              label: 'Project Summary',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                return sub?.project_summary || '';
              },
            },
            {
              label: 'GitHub Repository',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                return sub?.github_repo_url || '';
              },
            },
            {
              label: 'Demo Video URL',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                return sub?.demo_video_url || '';
              },
            },
            {
              label: 'Live Demo URL',
              get: (r) => {
                const sub = Array.isArray(r.project_submissions)
                  ? r.project_submissions[0]
                  : r.project_submissions;
                return sub?.live_demo_url || '';
              },
            },
            { label: 'Payment Status', get: (r) => r.payment_status },
            { label: 'Submission Status', get: (r) => r.status },
            { label: 'Rejection Reason', get: (r) => r.rejection_reason || '' },
            { label: 'Submitted At', get: (r) => r.created_at },
          ],
          rows
        );

        await audits.record({
          adminId: req.admin.id,
          teamId: null,
          action: 'TEAMS_CSV_EXPORTED',
          metadata: { ...getRequestMetadata(req), exportedCount: rows.length },
        });

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="agentathon-teams-export.csv"');
        return res.status(200).send(csvContent);
      } catch (err) {
        return next(err);
      }
    },

    async getTeamDetails(req, res, next) {
      try {
        const team = await teams.getTeamDetails(req.params.id);
        return sendSuccess(res, 200, 'Team details fetched successfully', team);
      } catch (err) {
        return next(err);
      }
    },

    async getTeamFiles(req, res, next) {
      try {
        const team = await teams.getTeamDetails(req.params.id);
        if (!team.project) {
          return sendSuccess(res, 200, 'No project files found', {
            paymentScreenshotUrl: null,
            paymentScreenshots: [],
            pptPdfUrl: null,
            expiresInSeconds: 0,
          });
        }
        const signed = await storage.createSignedTeamFileUrls({
          paymentScreenshotPath: team.project.paymentScreenshotPath,
          paymentScreenshots: team.project.paymentScreenshots,
          pptPdfPath: team.project.pptPdfPath,
        });
        return sendSuccess(res, 200, 'Signed file URLs generated successfully', signed);
      } catch (err) {
        return next(err);
      }
    },

    async verifyPayment(req, res, next) {
      try {
        const updated = await payments.verifyPayment({
          teamUuid: req.params.id,
          adminId: req.admin.id,
          notes: req.body?.notes,
          metadata: getRequestMetadata(req),
        });
        return sendSuccess(res, 200, 'Payment marked as verified', updated);
      } catch (err) {
        return next(err);
      }
    },

    async invalidatePayment(req, res, next) {
      try {
        const updated = await payments.invalidatePayment({
          teamUuid: req.params.id,
          adminId: req.admin.id,
          notes: req.body?.notes,
          metadata: getRequestMetadata(req),
        });
        return sendSuccess(res, 200, 'Payment marked as invalid', updated);
      } catch (err) {
        return next(err);
      }
    },

    async approveTeam(req, res, next) {
      try {
        const updated = await teams.approveTeam({
          teamUuid: req.params.id,
          adminId: req.admin.id,
          notes: req.body?.notes,
          metadata: getRequestMetadata(req),
        });
        return sendSuccess(res, 200, 'Team approved successfully', updated);
      } catch (err) {
        return next(err);
      }
    },

    async rejectTeam(req, res, next) {
      try {
        const updated = await teams.rejectTeam({
          teamUuid: req.params.id,
          adminId: req.admin.id,
          rejectionReason: req.body.rejectionReason,
          notes: req.body?.notes,
          metadata: getRequestMetadata(req),
        });
        return sendSuccess(res, 200, 'Team rejected successfully', updated);
      } catch (err) {
        return next(err);
      }
    },

    async updateNotes(req, res, next) {
      try {
        const updated = await teams.updateAdminNotes({
          teamUuid: req.params.id,
          adminId: req.admin.id,
          adminNotes: req.body.adminNotes,
          metadata: getRequestMetadata(req),
        });
        return sendSuccess(res, 200, 'Internal admin notes updated', updated);
      } catch (err) {
        return next(err);
      }
    },

    async listEmails(req, res, next) {
      try {
        const logs = await emails.listEmailLogs(req.query);
        return sendSuccess(res, 200, 'Email logs fetched successfully', logs);
      } catch (err) {
        return next(err);
      }
    },

    async retryEmail(req, res, next) {
      try {
        const updated = await emails.retryEmail(req.params.id);
        await audits.record({
          adminId: req.admin.id,
          teamId: updated.team_id,
          action: 'EMAIL_MANUAL_RETRY',
          newValue: { emailLogId: updated.id, status: updated.status },
          metadata: getRequestMetadata(req),
        });
        worker.triggerImmediatePoll();
        return sendSuccess(res, 200, 'Email requeued for delivery', updated);
      } catch (err) {
        return next(err);
      }
    },

    async listAuditLogs(req, res, next) {
      try {
        const logs = await audits.listAuditLogs(req.query);
        return sendSuccess(res, 200, 'Audit logs fetched successfully', logs);
      } catch (err) {
        return next(err);
      }
    },

    async sendEvaluationEmail(req, res, next) {
      try {
        const team = await teams.getTeamDetails(req.params.id);
        if (team.status !== 'APPROVED') {
          throw new ApiError(422, 'Evaluation emails can only be sent to approved teams');
        }
        const queuedRows = await emails.queueEvaluationEmail({
          team,
          subject: req.body.subject,
          message: req.body.message,
        });
        const queued = Array.isArray(queuedRows) ? queuedRows[0] : queuedRows;
        await audits.record({
          adminId: req.admin.id,
          teamId: team.id,
          action: 'EVALUATION_EMAIL_SENT',
          newValue: {
            emailLogId: queued?.id || null,
            recipientEmail: team.teamLeadEmail,
            subject: req.body.subject,
          },
          metadata: getRequestMetadata(req),
        });
        worker.triggerImmediatePoll();
        return sendSuccess(res, 200, 'Evaluation email queued for delivery', {
          emailLogId: queued?.id || null,
          teamId: team.teamId,
          teamName: team.teamName,
          recipientEmail: team.teamLeadEmail,
          subject: req.body.subject,
        });
      } catch (err) {
        return next(err);
      }
    },

    async sendPublicAnnouncement(req, res, next) {
      try {
        const uniqueIds = [...new Set(req.body.teamIds)];
        const selectedTeams = await teams.findTeamsByIds(uniqueIds);
        if (!selectedTeams || selectedTeams.length === 0) {
          throw new ApiError(404, 'No matching teams found for the selected IDs');
        }
        const queuedRows = await emails.queuePublicAnnouncementEmails({
          teams: selectedTeams,
          subject: req.body.subject,
          message: req.body.message,
        });
        await audits.record({
          adminId: req.admin.id,
          teamId: null,
          action: 'PUBLIC_ANNOUNCEMENT_SENT',
          newValue: {
            subject: req.body.subject,
            recipientCount: selectedTeams.length,
            teamIds: selectedTeams.map((t) => t.teamId),
          },
          metadata: getRequestMetadata(req),
        });
        worker.triggerImmediatePoll();
        return sendSuccess(res, 200, 'Public announcement queued for selected teams', {
          queuedCount: Array.isArray(queuedRows) ? queuedRows.length : selectedTeams.length,
          subject: req.body.subject,
          recipients: selectedTeams.map((t) => ({
            id: t.id,
            teamId: t.teamId,
            teamName: t.teamName,
            teamLeadName: t.teamLeadName,
            email: t.teamLeadEmail,
          })),
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const adminController = createAdminController();
