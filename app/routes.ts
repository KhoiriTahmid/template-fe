import {
  type RouteConfig,
  index,
  layout,
  route,
} from '@react-router/dev/routes';
import { ROUTES } from './const/routes';

export default [
  index(ROUTES.home.file),

  layout('routes/auth/layout.tsx', [
    route(ROUTES.login.path, ROUTES.login.file),
    route(ROUTES.signup.path, ROUTES.signup.file),
    route(ROUTES.forgotPassword.path, ROUTES.forgotPassword.file),
    route(ROUTES.resetPassword.path, ROUTES.resetPassword.file),
  ]),

  layout('routes/dashboard/layout.tsx', [
    route(ROUTES.dashboard.path, ROUTES.dashboard.file),
    route(ROUTES.users.path, ROUTES.users.file),
    route(ROUTES.roles.path, ROUTES.roles.file),
  ]),
] satisfies RouteConfig;
