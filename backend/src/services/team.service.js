import { teamRepository } from '../repositories/team.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { emailWorker } from '../workers/email.worker.js';

export function createPaymentService({
  teamRepo = teamRepository,
} = {}) {
  return {
    async verifyPayment({ teamUuid, adminId, notes, metadata }) {
      return teamRepo.updatePaymentStatus({
        teamUuid,
        adminId,
        newPaymentStatus: 'VERIFIED',
        notes,
        metadata,
      });
    },

    async invalidatePayment({ teamUuid, adminId, notes, metadata }) {
      return teamRepo.updatePaymentStatus({
        teamUuid,
        adminId,
        newPaymentStatus: 'INVALID',
        notes,
        metadata,
      });
    },
  };
}

export function createAuditService({ auditRepo = auditRepository } = {}) {
  return {
    async listAuditLogs(query) {
      return auditRepo.listAuditLogs(query);
    },
    async record(entry) {
      return auditRepo.record(entry);
    },
  };
}

export function createTeamService({
  teamRepo = teamRepository,
  auditRepo = auditRepository,
  worker = emailWorker,
} = {}) {
  return {
    async getDashboardStats(eventId = null) {
      return teamRepo.getDashboardStats(eventId);
    },

    async listTeams(filters) {
      return teamRepo.listTeams(filters);
    },

    async listTeamsForExport(filters) {
      return teamRepo.listTeamsForExport(filters);
    },

    async getTeamDetails(teamUuid) {
      return teamRepo.getTeamDetailsById(teamUuid);
    },

    async findTeamsByIds(teamUuids) {
      return teamRepo.findTeamsByIds(teamUuids);
    },

    async approveTeam({ teamUuid, adminId, notes, metadata }) {
      const updated = await teamRepo.approveTeam({
        teamUuid,
        adminId,
        notes,
        metadata,
      });
      worker.triggerImmediatePoll();
      return updated;
    },

    async rejectTeam({ teamUuid, adminId, rejectionReason, notes, metadata }) {
      const updated = await teamRepo.rejectTeam({
        teamUuid,
        adminId,
        rejectionReason,
        notes,
        metadata,
      });
      worker.triggerImmediatePoll();
      return updated;
    },

    async updateAdminNotes({ teamUuid, adminId, adminNotes, metadata }) {
      const result = await teamRepo.updateAdminNotes({ teamUuid, adminNotes });
      await auditRepo.record({
        adminId,
        teamId: teamUuid,
        action: 'ADMIN_NOTES_UPDATED',
        previousValue: { admin_notes: result.previousNotes || '' },
        newValue: { admin_notes: result.updated.admin_notes || '' },
        metadata: metadata || {},
      });
      return result.updated;
    },
  };
}

export const paymentService = createPaymentService();
export const auditService = createAuditService();
export const teamService = createTeamService();
