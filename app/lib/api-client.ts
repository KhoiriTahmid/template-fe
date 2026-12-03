import { ROUTES } from '@/const/routes';
import { getClientApiUrl } from '@/lib/env';
import type { ApiErrorEnvelope, ApiSuccessEnvelope } from '@/types/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: string[];

  constructor(params: {
    status: number;
    code: string;
    message: string;
    errors?: string[];
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.errors = params.errors ?? [];
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  skipAuthRefresh?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

function buildUrl(
  baseUrl: string,
  path: string,
  params?: RequestOptions['params'],
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function parseJsonSafe(res: Response): Promise<any> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function unwrapPayload<T>(data: unknown): T {
  if (
    data &&
    typeof data === 'object' &&
    'code' in data &&
    'payload' in data &&
    (data as ApiSuccessEnvelope<T>).code === 'success'
  ) {
    return (data as ApiSuccessEnvelope<T>).payload;
  }
  return data as T;
}

function toApiError(status: number, body: unknown): ApiError {
  if (body && typeof body === 'object') {
    const err = body as Partial<ApiErrorEnvelope>;
    return new ApiError({
      status,
      code: err.code ?? 'error',
      message: err.message ?? `Request failed with status ${status}`,
      errors: Array.isArray(err.errors) ? err.errors : [],
    });
  }

  return new ApiError({
    status,
    code: 'error',
    message:
      typeof body === 'string' && body.length > 0
        ? body
        : `Request failed with status ${status}`,
  });
}

async function refreshAccessToken(baseUrl: string): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${baseUrl}/auth/refresh?isRedirect=false`, {
          method: 'GET',
          credentials: 'include',
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export function createApiClient(getBaseUrl: () => string = getClientApiUrl) {
  async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const {
      body,
      params,
      headers: customHeaders,
      skipAuthRefresh = false,
      ...rest
    } = options;

    const baseUrl = getBaseUrl();
    const url = buildUrl(baseUrl, path, params);

    const headers = new Headers(customHeaders);
    let serializedBody: BodyInit | undefined;

    if (body instanceof FormData) {
      serializedBody = body;
    } else if (body !== undefined) {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      serializedBody = JSON.stringify(body);
    }

    const execute = () =>
      fetch(url, {
        ...rest,
        headers,
        body: serializedBody,
        credentials: 'include',
      });

    let res = await execute();

    if (
      res.status === 401 &&
      !skipAuthRefresh &&
      !path.startsWith('/auth/refresh') &&
      !path.startsWith('/auth/signin')
    ) {
      const refreshed = await refreshAccessToken(baseUrl);
      if (refreshed) {
        res = await execute();
      } else if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith(ROUTES.login.path)
      ) {
        const returnTo = `${window.location.pathname}${window.location.search}`;
        window.location.href = `${ROUTES.login.path}?returnTo=${encodeURIComponent(returnTo)}`;
      }
    }

    const parsed = await parseJsonSafe(res);

    if (!res.ok) {
      throw toApiError(res.status, parsed);
    }

    return unwrapPayload<T>(parsed);
  }

  return {
    get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...options, method: 'GET' }),
    post: <T>(
      path: string,
      body?: unknown,
      options?: Omit<RequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'POST', body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options?: Omit<RequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T>(
      path: string,
      options?: Omit<RequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'DELETE' }),
  };
}

export const apiClient = createApiClient();
