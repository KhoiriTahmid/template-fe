import { redirect } from 'react-router';
import type { Route } from './+types/home';
import { ROUTES } from '@/const/routes';
import { getOptionalUser } from '@/services/auth.server';

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getOptionalUser(request);
  throw redirect(user ? ROUTES.dashboard.path : ROUTES.login.path);
}

export default function HomePage() {
  return null;
}
