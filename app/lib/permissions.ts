import type { PermissionMap } from '@/types/auth';

export interface PermissionSubject {
  role?: {
    permissions?: PermissionMap | null;
  } | null;
}

export function getUserPermissions(
  user?: PermissionSubject | null,
): PermissionMap {
  return user?.role?.permissions ?? {};
}

/**
 * Matches template-be-nest PermissionGuard logic:
 * - FULL_ACCESS: true grants all permissions
 * - string: user must have permissions[key] === true
 * - string[]: user must have AT LEAST ONE of the keys (OR semantics, matching backend PermissionGuard)
 */
export function hasPermission(
  user: PermissionSubject | null | undefined,
  required?: string | string[],
): boolean {
  if (!required || (Array.isArray(required) && required.length === 0)) {
    return true;
  }

  const permissions = getUserPermissions(user);
  if (permissions.FULL_ACCESS === true) {
    return true;
  }

  const keys = Array.isArray(required) ? required : [required];
  return keys.some((key) => permissions[key] === true);
}
