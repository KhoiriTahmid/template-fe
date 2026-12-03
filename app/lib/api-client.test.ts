import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, createApiClient } from '@/lib/api-client';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('apiClient', () => {
  const client = createApiClient(() => 'http://localhost:3001');

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('unwraps ResponseInterceptor { code: "success", payload } envelope', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ code: 'success', message: '', payload: { id: 'u-1' } }),
      );

    const res = await client.get<{ id: string }>('/auth/me');
    expect(res).toEqual({ id: 'u-1' });
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3001/auth/me',
      expect.objectContaining({ credentials: 'include', method: 'GET' }),
    );
  });

  it('throws typed ApiError with backend errors[] on failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse(
        {
          code: 'bad_request',
          message: 'Validation failed',
          errors: ['email must be an email'],
        },
        400,
      ),
    );

    try {
      await client.post('/users', { email: 'bad' });
      expect.unreachable('should throw');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      const apiErr = err as ApiError;
      expect(apiErr.status).toBe(400);
      expect(apiErr.code).toBe('bad_request');
      expect(apiErr.errors).toEqual(['email must be an email']);
    }
  });

  it('uses single-flight lock on parallel 401 responses to refresh once and retry', async () => {
    let refreshCount = 0;
    let firstDone = false;
    let secondDone = false;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/auth/refresh')) {
        refreshCount += 1;
        return jsonResponse({ code: 'success', message: '', payload: {} }, 200);
      }
      if (url.endsWith('/users')) {
        if (!firstDone) {
          firstDone = true;
          return jsonResponse({ code: 'unauthorized', message: 'Expired' }, 401);
        }
        return jsonResponse({ code: 'success', message: '', payload: ['u1'] });
      }
      if (url.endsWith('/roles')) {
        if (!secondDone) {
          secondDone = true;
          return jsonResponse({ code: 'success', message: '', payload: [] }, 401);
        }
        return jsonResponse({ code: 'success', message: '', payload: ['r1'] });
      }
      return jsonResponse({}, 404);
    });

    const [users, roles] = await Promise.all([
      client.get<string[]>('/users'),
      client.get<string[]>('/roles'),
    ]);

    expect(refreshCount).toBe(1);
    expect(users).toEqual(['u1']);
    expect(roles).toEqual(['r1']);
  });
});
