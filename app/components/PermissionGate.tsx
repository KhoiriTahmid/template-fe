import type { ReactNode } from 'react';
import { hasPermission } from '@/lib/permissions';
import type { AuthUser } from '@/types/auth';

interface PermissionGateProps {
  user: Pick<AuthUser, 'role'> | null | undefined;
  require?: string | string[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  user,
  require,
  fallback = null,
  children,
}: PermissionGateProps) {
  if (!hasPermission(user, require)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}
