import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiFieldError } from '../types/agentathon';

const DEFAULT_BASE_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? '/api/agentathon'
    : 'http://localhost:5000/api/agentathon';

export const AGENTATHON_API_BASE_URL =
  import.meta.env.VITE_AGENTATHON_API_URL || DEFAULT_BASE_URL;

const ADMIN_TOKEN_SESSION_KEY = 'agentathon_admin_access_token';

let csrfTokenMemory: string | null = null;
let adminAccessTokenMemory: string | null = null;

export function setCsrfToken(token: string | null): void {
  csrfTokenMemory = token;
}

export function getCsrfToken(): string | null {
  if (csrfTokenMemory) return csrfTokenMemory;
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)agentathon_csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function setAdminAccessToken(token: string | null): void {
  adminAccessTokenMemory = token;
  if (typeof sessionStorage === 'undefined') return;
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getAdminAccessToken(): string | null {
  if (adminAccessTokenMemory) return adminAccessTokenMemory;
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const stored = sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY);
    if (stored) adminAccessTokenMemory = stored;
    return stored;
  } catch {
    return null;
  }
}

export const agentathonApi = axios.create({
  baseURL: AGENTATHON_API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
});

agentathonApi.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const method = (config.method || 'get').toUpperCase();
  const url = config.url || '';

  if (url.startsWith('/admin') && !url.startsWith('/admin/login') && !url.startsWith('/admin/refresh')) {
    const accessToken = getAdminAccessToken();
    if (accessToken && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) {
      config.headers.set('X-CSRF-Token', csrf);
    }
  }
  return config;
});

let refreshPromise: Promise<boolean> | null = null;

agentathonApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ success: boolean; message: string; errors?: ApiFieldError[] }>) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isAdminEndpoint = url.startsWith('/admin') && !url.startsWith('/admin/login') && !url.startsWith('/admin/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && isAdminEndpoint) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = agentathonApi
            .post('/admin/refresh')
            .then((res) => {
              const newCsrf = res.data?.data?.csrfToken;
              if (newCsrf) setCsrfToken(newCsrf);
              const newAccess = res.data?.data?.accessToken;
              if (newAccess) setAdminAccessToken(newAccess);
              return true;
            })
            .catch(() => {
              setAdminAccessToken(null);
              return false;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const refreshed = await refreshPromise;
        if (refreshed) {
          originalRequest.headers.delete('Authorization');
          return agentathonApi(originalRequest);
        }
      } catch {
        // fall through to rejection
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown): {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
} {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string; errors?: ApiFieldError[] } | undefined;
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (item.field && !fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
    return {
      message: data?.message || error.message || 'Request failed',
      fieldErrors,
      status,
    };
  }
  if (error instanceof Error) {
    return { message: error.message, fieldErrors: {} };
  }
  return { message: 'An unexpected error occurred', fieldErrors: {} };
}
