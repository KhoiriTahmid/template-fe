import { redirect } from 'react-router';
import { ROUTES } from '@/const/routes';
import { getServerApiUrl } from '@/lib/env';
import type { ApiSuccessEnvelope } from '@/types/api';
import type { AuthUser } from '@/types/auth';

export async function getOptionalUser(
  request: Request,
): Promise<AuthUser | null> {
  const cookie = request.headers.get('cookie');
  if (!cookie) return null;

  const baseUrl = getServerApiUrl();

  try {
    const res = await fetch(`${baseUrl}/auth/me`, {
      method: 'GET',
      headers: { cookie },
    });

    if (!res.ok) return null;

    const json = (await res.json()) as ApiSuccessEnvelope<AuthUser> | AuthUser;
    if (json && typeof json === 'object' && 'payload' in json) {
      return json.payload;
    }
    return json;
  } catch {
    return null;
  }
}

export async function requireAuth(request: Request): Promise<AuthUser> {
  const user = await getOptionalUser(request);
  if (user) return user;

  const url = new URL(request.url);
  const returnTo = `${url.pathname}${url.search}`;
  const target =
    returnTo && returnTo !== '/'
      ? `${ROUTES.login.path}?returnTo=${encodeURIComponent(returnTo)}`
      : ROUTES.login.path;

  throw redirect(target);
}

export async function requireGuest(request: Request): Promise<null> {
  const user = await getOptionalUser(request);
  if (user) {
    throw redirect(ROUTES.dashboard.path);
  }
  return null;
}
