Use this repository as a GitHub Template (click **Use this template**) or clone it directly for a new SSR React web application paired with `template-be-nest`.

# FRONTEND (`template-fe`)

React 19 + React Router v7 (SSR, Node.js) + Vite 7 + TypeScript + Mantine + `@yak/react` (zero-runtime styled-components) + TanStack Query v5 + TanStack Table v8 + Zod.

## Requirements
- `yarn` (v1.22.x — do not use `npm`)
- Node.js v22+
- Running backend (`template-be-nest` on `http://localhost:3001`)

## Prepare
1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
2. Verify `.env.local` values:
```env
VITE_API_URL=http://localhost:3001
API_INTERNAL_URL=http://localhost:3001
VITE_APP_NAME=My App
```
3. Make sure your backend `.env.local` allows this frontend origin:
```env
FRONTEND_URL=http://localhost:3000
```

## Step By Step: How to Install & Start
1. Install dependencies:
```bash
yarn install
```
2. Start the development server (SSR + HMR):
```bash
yarn dev
```
3. Open `http://localhost:3000` (use `localhost`, not `127.0.0.1`, so httpOnly auth cookies work consistently with `http://localhost:3001`).

---

# ARCHITECTURE

```text
app/
├── components/        # Reusable UI: DashboardShell, DataTable, PageHeader, ConfirmModal, FormErrorAlert, PermissionGate
├── const/             # Centralized ROUTES & PERMISSIONS constants
├── features/          # Feature API clients & query keys (auth, users, roles)
├── lib/               # api-client (unwrap + single-flight 401 refresh), env, permissions, query-client, zod-validator
├── routes/            # React Router v7 route modules (home, auth/*, dashboard/*)
├── services/          # Server-only SSR helpers (*.server.ts)
├── styles/            # Global CSS
├── types/             # Shared API & Auth TypeScript types
├── utils/             # SEO/Meta helper (buildMeta)
├── root.tsx           # Root layout, MantineProvider, Notifications, QueryClientProvider, ErrorBoundary
├── routes.ts          # Explicit route table
└── theme.ts           # Mantine theme configuration
```

## Key Patterns Built-In
- **Zero-Runtime Styling (`Mantine` + `@yak/react`):** Use Mantine components for standard UI primitives and `@yak/react` (`styled.*`) for custom layout/cards referencing Mantine CSS variables (`var(--mantine-...)`). No Tailwind clutter and no runtime CSS-in-JS SSR hacks.
- **Backend Contract Alignment (`app/lib/api-client.ts`):**
  - Sends `credentials: 'include'` for httpOnly `access_token` & `refresh_token` cookies.
  - Automatically unwraps `{ code: 'success', message, payload }` from `ResponseInterceptor`.
  - Automatically parses `{ code, message, errors[] }` into typed `ApiError`.
  - Handles parallel `401` responses with a single-flight lock hitting `GET /auth/refresh?isRedirect=false`.
- **SSR Auth Guards (`app/services/auth.server.ts`):**
  - `requireAuth(request)` forwards incoming cookies to `GET /auth/me` on the server and redirects unauthenticated users to `/login?returnTo=...`.
  - `requireGuest(request)` redirects authenticated users away from `/login` and `/signup` to `/dashboard`.
- **Reusable `<DataTable>` (`app/components/DataTable.tsx`):**
  - Powered by TanStack Table v8 + Mantine Table/Pagination with server-side pagination (`limit`, `offset`, `count`), debounced search, status filter (`active` / `archive` / `all`), loading skeletons, and empty states.

---

# OTHERS

## Scripts
```bash
# Development server (port 3000)
yarn dev

# Typegen + TypeScript check
yarn typecheck

# Unit tests (Vitest)
yarn test

# Production SSR build
yarn build

# Run production SSR server
yarn start

# Lint & format
yarn lint
yarn format
```

## Adding a New CRUD Feature Quickly
1. Add route constant in `app/const/routes.ts` and register it in `app/routes.ts`.
2. Add API + query keys in `app/features/<feature>/<feature>.api.ts`.
3. Add nav link (with optional permission key) in `app/components/DashboardShell.tsx`.
4. Copy `app/routes/dashboard/users.tsx` as a template for your `<DataTable>` + Create/Edit modal + `<ConfirmModal>`.
