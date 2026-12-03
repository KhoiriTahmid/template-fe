export type PermissionMap = Record<string, boolean>;

export interface Role {
  roleId: string;
  name: string;
  description?: string | null;
  permissions: PermissionMap;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  roleId: string;
  picture?: string | null;
  authProvider?: string | null;
  isEmailVerified?: boolean;
  role?: Role | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface MessageResponse {
  message: string;
}
