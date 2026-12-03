import { apiClient } from '@/lib/api-client';
import { getClientApiUrl } from '@/lib/env';
import type { AuthTokens, AuthUser, MessageResponse } from '@/types/auth';

export const authApi = {
  me: () => apiClient.get<AuthUser>('/auth/me'),

  signInByEmail: (body: { email: string; password: string }) =>
    apiClient.post<AuthTokens>('/auth/signin-by-email', body, {
      params: { isRedirect: false },
      skipAuthRefresh: true,
    }),

  signUpByEmail: (body: { name: string; email: string; password: string }) =>
    apiClient.post<MessageResponse>('/auth/signup-by-email', body, {
      skipAuthRefresh: true,
    }),

  resendVerification: (email: string) =>
    apiClient.post<MessageResponse>(
      '/auth/resend-verification',
      { email },
      { skipAuthRefresh: true },
    ),

  forgotPassword: (email: string) =>
    apiClient.post<MessageResponse>(
      '/auth/forgot-password',
      { email },
      { skipAuthRefresh: true },
    ),

  resetPassword: (body: { token: string; newPassword: string }) =>
    apiClient.post<MessageResponse>('/auth/reset-password', body, {
      skipAuthRefresh: true,
    }),

  getGoogleAuthUrl: () => `${getClientApiUrl()}/auth/signin-by-google`,
};
