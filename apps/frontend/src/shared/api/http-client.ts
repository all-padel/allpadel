import type { ApiErrorResponse } from '@allpadel/shared-contracts';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Client REST minimal : toutes les requêtes passent par /allpadel-api (proxy Vite en dev, même origine en prod). */
export async function apiGet<T>(
  path: string,
  fetchFn: typeof fetch = fetch,
): Promise<T> {
  const res = await fetchFn(`/allpadel-api${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    const body = (await res
      .json()
      .catch(() => null)) as ApiErrorResponse | null;
    throw new ApiError(
      res.status,
      body?.error.code ?? 'HTTP_ERROR',
      body?.error.message ?? res.statusText,
    );
  }
  return (await res.json()) as T;
}
