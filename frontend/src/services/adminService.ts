import { agentathonApi } from './apiClient';
import type {
  ApiResponse,
  AuditLogItem,
  DashboardStats,
  EmailLogItem,
  EvaluationEmailResponse,
  PaginatedResponse,
  PublicAnnouncementResponse,
  SignedTeamFiles,
  TeamDetail,
  TeamSummary,
} from '../types/agentathon';

export interface ListTeamsParams {
  page?: number;
  limit?: number;
  search?: string;
  problemStatementId?: string;
  status?: string;
  paymentStatus?: string;
  sortOrder?: 'asc' | 'desc';
}

export const adminService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await agentathonApi.get<ApiResponse<DashboardStats>>('/admin/dashboard');
    return res.data.data;
  },

  async listTeams(params: ListTeamsParams): Promise<PaginatedResponse<TeamSummary>> {
    const res = await agentathonApi.get<ApiResponse<PaginatedResponse<TeamSummary>>>('/admin/teams', {
      params,
    });
    return res.data.data;
  },

  async exportTeamsCsv(params: Omit<ListTeamsParams, 'page' | 'limit'>): Promise<Blob> {
    const res = await agentathonApi.get<Blob>('/admin/teams/export', {
      params,
      responseType: 'blob',
    });
    return res.data;
  },

  async getTeamDetails(id: string): Promise<TeamDetail> {
    const res = await agentathonApi.get<ApiResponse<TeamDetail>>(`/admin/teams/${id}`);
    return res.data.data;
  },

  async getTeamFiles(id: string): Promise<SignedTeamFiles> {
    const res = await agentathonApi.get<ApiResponse<SignedTeamFiles>>(`/admin/teams/${id}/files`);
    return res.data.data;
  },

  async verifyPayment(id: string, notes?: string): Promise<void> {
    await agentathonApi.patch(`/admin/teams/${id}/payment/verify`, notes ? { notes } : {});
  },

  async invalidatePayment(id: string, notes?: string): Promise<void> {
    await agentathonApi.patch(`/admin/teams/${id}/payment/invalidate`, notes ? { notes } : {});
  },

  async approveTeam(id: string, notes?: string): Promise<void> {
    await agentathonApi.patch(`/admin/teams/${id}/approve`, notes ? { notes } : {});
  },

  async rejectTeam(id: string, rejectionReason: string, notes?: string): Promise<void> {
    await agentathonApi.patch(`/admin/teams/${id}/reject`, {
      rejectionReason,
      ...(notes ? { notes } : {}),
    });
  },

  async updateNotes(id: string, adminNotes: string): Promise<void> {
    await agentathonApi.patch(`/admin/teams/${id}/notes`, { adminNotes });
  },

  async sendEvaluationEmail(
    teamUuid: string,
    payload: { subject: string; message: string }
  ): Promise<EvaluationEmailResponse> {
    const res = await agentathonApi.post<ApiResponse<EvaluationEmailResponse>>(
      `/admin/teams/${teamUuid}/evaluation-email`,
      payload
    );
    return res.data.data;
  },

  async sendPublicAnnouncement(payload: {
    subject: string;
    message: string;
    teamIds: string[];
  }): Promise<PublicAnnouncementResponse> {
    const res = await agentathonApi.post<ApiResponse<PublicAnnouncementResponse>>(
      '/admin/announcements/send',
      payload
    );
    return res.data.data;
  },

  async listEmailLogs(params: {
    page?: number;
    limit?: number;
    status?: string;
    emailType?: string;
  }): Promise<PaginatedResponse<EmailLogItem>> {
    const res = await agentathonApi.get<ApiResponse<PaginatedResponse<EmailLogItem>>>('/admin/emails', {
      params,
    });
    return res.data.data;
  },

  async retryEmail(emailId: string): Promise<void> {
    await agentathonApi.post(`/admin/emails/${emailId}/retry`);
  },

  async listAuditLogs(params: {
    page?: number;
    limit?: number;
    teamId?: string;
  }): Promise<PaginatedResponse<AuditLogItem>> {
    const res = await agentathonApi.get<ApiResponse<PaginatedResponse<AuditLogItem>>>(
      '/admin/audit-logs',
      { params }
    );
    return res.data.data;
  },
};
