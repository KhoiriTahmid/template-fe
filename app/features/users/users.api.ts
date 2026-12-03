import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse, PaginationParams } from '@/types/api';
import type { AuthUser } from '@/types/auth';

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  roleId?: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  roleId?: string;
}

export const usersQueryKeys = {
  all: ['users'] as const,
  list: (params: PaginationParams) => ['users', 'list', params] as const,
};

export const usersApi = {
  list: (params: PaginationParams) =>
    apiClient.get<PaginatedResponse<AuthUser>>('/users', {
      params: {
        search: params.search,
        limit: params.limit ?? 10,
        offset: params.offset ?? 0,
        status: params.status ?? 'active',
      },
    }),

  create: (body: CreateUserPayload) => apiClient.post<AuthUser>('/users', body),

  update: (userId: string, body: UpdateUserPayload) =>
    apiClient.patch<AuthUser>(`/users/${userId}`, body),

  delete: (userId: string, isForceDelete = false) =>
    apiClient.delete<boolean>(`/users/${userId}`, {
      params: { isForceDelete },
    }),

  restore: (userId: string) => apiClient.post<boolean>(`/users/${userId}/restore`),
};
