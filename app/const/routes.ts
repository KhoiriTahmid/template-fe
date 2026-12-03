export const ROUTES = {
  home: { path: '/', file: 'routes/home.tsx' },

  // Guest-only auth routes
  login: { path: '/login', file: 'routes/auth/login.tsx' },
  signup: { path: '/signup', file: 'routes/auth/signup.tsx' },
  forgotPassword: {
    path: '/forgot-password',
    file: 'routes/auth/forgot-password.tsx',
  },
  resetPassword: {
    path: '/reset-password',
    file: 'routes/auth/reset-password.tsx',
  },

  // Protected dashboard routes
  dashboard: { path: '/dashboard', file: 'routes/dashboard/index.tsx' },
  users: { path: '/users', file: 'routes/dashboard/users.tsx' },
  roles: { path: '/roles', file: 'routes/dashboard/roles.tsx' },
} as const;
