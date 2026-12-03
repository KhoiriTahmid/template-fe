import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse, PaginationParams } from '@/types/api';
import type { PermissionMap, Role } from '@/types/auth';

export interface CreateRolePayload {
  name: string;
  description?: string;
  permissions: PermissionMap;
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  permissions?: PermissionMap;
}

export const rolesQueryKeys = {
  all: ['roles'] as const,
  list: (params: PaginationParams) => ['roles', 'list', params] as const,
};

export const rolesApi = {
  list: (params: PaginationParams) =>
    apiClient.get<PaginatedResponse<Role>>('/roles', {
      params: {
        search: params.search,
        limit: params.limit ?? 10,
        offset: params.offset ?? 0,
        status: params.status ?? 'active',
      },
    }),

  create: (body: CreateRolePayload) => apiClient.post<Role>('/roles', body),

  update: (roleId: string, body: UpdateRolePayload) =>
    apiClient.patch<Role>(`/roles/${roleId}`, body),

  delete: (roleId: string, isForceDelete = false) =>
    apiClient.delete<boolean>(`/roles/${roleId}`, {
      params: { isForceDelete },
    }),

  restore: (roleId: string) => apiClient.post<boolean>(`/roles/${roleId}/restore`),
};
