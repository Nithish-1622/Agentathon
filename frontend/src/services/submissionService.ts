import { agentathonApi } from './apiClient';
import type {
  ApiResponse,
  EventConfig,
  ProblemStatementItem,
  SubmissionDraft,
  SubmissionResult,
  TeamNameBloomSnapshot,
  TeamNameCheckResult,
} from '../types/agentathon';

export const submissionService = {
  async getConfig(): Promise<EventConfig> {
    const res = await agentathonApi.get<ApiResponse<EventConfig>>('/config');
    return res.data.data;
  },

  async getProblemStatements(): Promise<ProblemStatementItem[]> {
    const res = await agentathonApi.get<ApiResponse<{ problemStatements: ProblemStatementItem[] }>>(
      '/problem-statements'
    );
    return res.data.data.problemStatements;
  },

  async getTeamNameBloom(): Promise<TeamNameBloomSnapshot> {
    const res = await agentathonApi.get<ApiResponse<TeamNameBloomSnapshot>>('/team-name/bloom');
    return res.data.data;
  },

  async checkTeamNameAvailability(name: string): Promise<TeamNameCheckResult> {
    const res = await agentathonApi.get<ApiResponse<TeamNameCheckResult>>('/team-name/check', {
      params: { name },
    });
    return res.data.data;
  },

  async registerTeam(params: {
    draft: SubmissionDraft;
    paymentScreenshots: File[];
    projectPpt: File;
  }): Promise<SubmissionResult> {
    const { draft, paymentScreenshots, projectPpt } = params;
    const formData = new FormData();

    formData.append('teamName', draft.teamName.trim());
    formData.append('teamLeadName', draft.teamLeadName.trim());
    formData.append('teamLeadEmail', draft.teamLeadEmail.trim().toLowerCase());
    formData.append('teamLeadPhone', draft.teamLeadPhone.trim());
    formData.append('alternateMobileNumber', draft.alternateMobileNumber.trim());
    formData.append('collegeName', draft.collegeName.trim());
    formData.append('teamHeadDepartment', draft.teamHeadDepartment.trim());
    formData.append(
      'teamMembers',
      JSON.stringify(draft.teamMembers.map((m) => m.trim()).filter(Boolean))
    );
    formData.append('problemStatementId', draft.problemStatementId);
    formData.append('projectName', draft.projectName.trim());
    formData.append('projectSummary', draft.projectSummary.trim().replace(/\s+/g, ' '));
    formData.append('githubRepoUrl', draft.githubRepoUrl.trim());
    formData.append('demoVideoUrl', draft.demoVideoUrl.trim());
    formData.append('liveDemoUrl', draft.liveDemoUrl.trim());
    formData.append('idempotencyKey', draft.idempotencyKey);
    paymentScreenshots.forEach((file) => {
      formData.append('paymentScreenshots', file);
    });
    formData.append('projectPpt', projectPpt);

    const res = await agentathonApi.post<ApiResponse<SubmissionResult>>('/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },
};
