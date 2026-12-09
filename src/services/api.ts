import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
  AdminDashboardStats,
  AdminUserSummary,
  AgeGroupType,
  ApiResponse,
  AwardCategory,
  GuardianInfo,
  NominateForType,
  Nomination,
  NominationStatus,
  PulseActivityItem,
  User,
  VerifyNominationResult,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  __retried?: boolean;
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ocai_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const config = error.config as RetryableConfig | undefined;
    if (
      config &&
      !config.__retried &&
      (error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout'))
    ) {
      config.__retried = true;
      return apiClient.request(config);
    }

    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('ocai_token');
        localStorage.removeItem('ocai_user');
      }
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiResponse<unknown> | undefined;
    if (data?.message) return data.message;
    if (error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout')) {
      return 'Server took too long to respond while waking up. Please try again.';
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred. Please try again.';
};

export const authApi = {
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    mobile: string;
    organization?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/register',
      payload
    );
    return res.data;
  },
  login: async (payload: { email: string; password: string }) => {
    const res = await apiClient.post<
      ApiResponse<
        | { token: string; user: User; requires2FA?: false }
        | { requires2FA: true; tempToken: string }
      >
    >('/auth/login', payload);
    return res.data;
  },
  verify2faLogin: async (payload: { tempToken: string; code: string }) => {
    const res = await apiClient.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/2fa/verify-login',
      payload
    );
    return res.data;
  },
  recover2fa: async (payload: { tempToken: string; password: string; mobile: string }) => {
    const res = await apiClient.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/2fa/recover',
      payload
    );
    return res.data;
  },
  forgotPassword: async (payload: { email: string; mobile: string }) => {
    const res = await apiClient.post<
      ApiResponse<{
        resetToken: string;
        email: string;
        twoFactorEnabled: boolean;
        expiresInMinutes: number;
      }>
    >('/auth/forgot-password', payload);
    return res.data;
  },
  resetPassword: async (payload: {
    resetToken: string;
    newPassword: string;
    disable2fa?: boolean;
  }) => {
    const res = await apiClient.post<ApiResponse<{ twoFactorDisabled: boolean }>>(
      '/auth/reset-password',
      payload
    );
    return res.data;
  },
  getMe: async () => {
    const res = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me');
    return res.data;
  },
  updateProfile: async (payload: {
    name: string;
    mobile: string;
    organization?: string;
  }) => {
    const res = await apiClient.patch<ApiResponse<{ user: User }>>(
      '/auth/profile',
      payload
    );
    return res.data;
  },
  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    const res = await apiClient.patch<ApiResponse<null>>('/auth/password', payload);
    return res.data;
  },
  setup2fa: async () => {
    const res = await apiClient.post<
      ApiResponse<{ secret: string; otpauthUrl: string }>
    >('/auth/2fa/setup');
    return res.data;
  },
  enable2fa: async (code: string) => {
    const res = await apiClient.post<
      ApiResponse<{ user: User; backupCodes: string[] }>
    >('/auth/2fa/enable', { code });
    return res.data;
  },
  disable2fa: async (password: string) => {
    const res = await apiClient.post<ApiResponse<{ user: User }>>('/auth/2fa/disable', {
      password,
    });
    return res.data;
  },
  regenerateBackupCodes: async (password: string) => {
    const res = await apiClient.post<ApiResponse<{ backupCodes: string[] }>>(
      '/auth/2fa/backup-codes',
      { password }
    );
    return res.data;
  },
};

export const awardsApi = {
  list: async (params?: {
    search?: string;
    active?: 'true' | 'false' | 'all';
    badge?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<AwardCategory[]>>('/awards', { params });
    return res.data;
  },
};

export const nominationsApi = {
  submit: async (payload: {
    nominateFor: NominateForType;
    nomineeName: string;
    awardCategory: string;
    ageGroup: AgeGroupType;
    mobile: string;
    email: string;
    socialMediaUrl: string;
    biography: string;
    nomineeImage?: string;
    guardianInfo?: GuardianInfo;
  }) => {
    const res = await apiClient.post<ApiResponse<Nomination>>('/nominations', payload);
    return res.data;
  },
  getMine: async () => {
    const res = await apiClient.get<ApiResponse<Nomination[]>>('/nominations/me');
    return res.data;
  },
  verify: async (nominationId: string) => {
    const res = await apiClient.get<ApiResponse<VerifyNominationResult>>(
      `/nominations/verify/${encodeURIComponent(nominationId)}`
    );
    return res.data;
  },
  getPulse: async () => {
    const res = await apiClient.get<ApiResponse<PulseActivityItem[]>>('/nominations/pulse');
    return res.data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const res = await apiClient.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard');
    return res.data;
  },
  listNominations: async (params?: {
    search?: string;
    status?: string;
    awardCategory?: string;
    ageGroup?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<Nomination[]>>('/admin/nominations', {
      params,
    });
    return res.data;
  },
  exportNominationsCsv: async (params?: {
    search?: string;
    status?: string;
    awardCategory?: string;
    ageGroup?: string;
  }) => {
    const res = await apiClient.get<Blob>('/admin/nominations/export', {
      params,
      responseType: 'blob',
    });
    return res.data;
  },
  updateNominationStatus: async (
    id: string,
    payload: {
      status: NominationStatus;
      adminRemarks: string;
      juryScore?: { innovation: number; impact: number; clarity: number };
    }
  ) => {
    const res = await apiClient.patch<ApiResponse<Nomination>>(
      `/admin/nominations/${id}/status`,
      payload
    );
    return res.data;
  },
  createAward: async (payload: {
    title: string;
    badgeLabel: string;
    description: string;
    eligibilityCriteria: string;
    accentColor?: string;
    displayOrder?: number;
    isActive?: boolean;
  }) => {
    const res = await apiClient.post<ApiResponse<AwardCategory>>('/admin/awards', payload);
    return res.data;
  },
  updateAward: async (
    id: string,
    payload: Partial<{
      title: string;
      badgeLabel: string;
      description: string;
      eligibilityCriteria: string;
      accentColor: string;
      displayOrder: number;
      isActive: boolean;
    }>
  ) => {
    const res = await apiClient.patch<ApiResponse<AwardCategory>>(
      `/admin/awards/${id}`,
      payload
    );
    return res.data;
  },
  listUsers: async (params?: {
    search?: string;
    role?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<AdminUserSummary[]>>('/admin/users', {
      params,
    });
    return res.data;
  },
  getUserDetails: async (id: string) => {
    const res = await apiClient.get<
      ApiResponse<{ user: AdminUserSummary; nominations: Nomination[] }>
    >(`/admin/users/${id}`);
    return res.data;
  },
};
