import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet } from './http-client';

const json = (status: number, body: unknown) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('apiGet', () => {
  it('préfixe /allpadel-api et renvoie le JSON', async () => {
    const fetchFn = json(200, { status: 'ok', version: '1.0.0' });
    await expect(apiGet('/health', fetchFn)).resolves.toEqual({
      status: 'ok',
      version: '1.0.0',
    });
    expect(fetchFn).toHaveBeenCalledWith(
      '/allpadel-api/health',
      expect.anything(),
    );
  });

  it('lève une ApiError avec le code renvoyé par l’API', async () => {
    const fetchFn = json(404, {
      error: { code: 'NOT_FOUND', message: 'Ressource introuvable' },
    });
    await expect(apiGet('/x', fetchFn)).rejects.toMatchObject(
      new ApiError(404, 'NOT_FOUND', 'Ressource introuvable'),
    );
  });
});
