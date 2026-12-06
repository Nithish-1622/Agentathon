import {
  agentathonApi,
  setAdminAccessToken,
  setCsrfToken,
} from './apiClient';
import type { AdminUser, ApiResponse } from '../types/agentathon';

interface AuthPayload {
  admin: AdminUser;
  csrfToken: string | null;
  accessToken?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<AdminUser> {
    const res = await agentathonApi.post<ApiResponse<AuthPayload>>('/admin/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    if (res.data.data.csrfToken) {
      setCsrfToken(res.data.data.csrfToken);
    }
    if (res.data.data.accessToken) {
      setAdminAccessToken(res.data.data.accessToken);
    }
    return res.data.data.admin;
  },

  async refresh(): Promise<AdminUser> {
    const res = await agentathonApi.post<ApiResponse<AuthPayload>>('/admin/refresh');
    if (res.data.data.csrfToken) {
      setCsrfToken(res.data.data.csrfToken);
    }
    if (res.data.data.accessToken) {
      setAdminAccessToken(res.data.data.accessToken);
    }
    return res.data.data.admin;
  },

  async logout(): Promise<void> {
    try {
      await agentathonApi.post('/admin/logout');
    } finally {
      setCsrfToken(null);
      setAdminAccessToken(null);
    }
  },

  async getMe(): Promise<AdminUser> {
    const res = await agentathonApi.get<ApiResponse<AuthPayload>>('/admin/me');
    if (res.data.data.csrfToken) {
      setCsrfToken(res.data.data.csrfToken);
    }
    return res.data.data.admin;
  },
};
