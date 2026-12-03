import { Outlet, useOutletContext } from 'react-router';
import type { Route } from './+types/layout';
import { DashboardShell } from '@/components/DashboardShell';
import { requireAuth } from '@/services/auth.server';
import type { AuthUser } from '@/types/auth';

export interface DashboardOutletContext {
  user: AuthUser;
}

export function useCurrentUser(): AuthUser {
  return useOutletContext<DashboardOutletContext>().user;
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAuth(request);
  return { user };
}

export default function DashboardLayout({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;

  return (
    <DashboardShell user={user}>
      <Outlet context={{ user } satisfies DashboardOutletContext} />
    </DashboardShell>
  );
}
