/**
 * Thin client for the aurum backend (oneBackend gateway -> /aurum/api).
 * Every call either returns data or throws ApiError with a user-readable
 * message; nothing silently falls back to browser storage.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/aurum/api').replace(/\/+$/, '');

const ADMIN_TOKEN_KEY = 'aurum_admin_jwt';
const CUSTOMER_TOKEN_KEY = 'keyaar_customer_jwt';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function read(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export const tokens = {
  admin: () => read(ADMIN_TOKEN_KEY),
  setAdmin: (t: string | null) => write(ADMIN_TOKEN_KEY, t),
  customer: () => read(CUSTOMER_TOKEN_KEY),
  setCustomer: (t: string | null) => write(CUSTOMER_TOKEN_KEY, t),
};

type Auth = 'none' | 'admin' | 'customer';

export async function apiRequest<T = unknown>(
  path: string,
  { method = 'GET', body, auth = 'none', headers = {}, cache, next }: {
    method?: string;
    body?: unknown;
    auth?: Auth;
    headers?: Record<string, string>;
    cache?: RequestCache;
    /** Server-side data cache (ISR): { revalidate, tags } */
    next?: { revalidate?: number; tags?: string[] };
  } = {}
): Promise<T> {
  const h: Record<string, string> = { ...headers };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  const token = auth === 'admin' ? tokens.admin() : auth === 'customer' ? tokens.customer() : null;
  if (token) h.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: h,
      body: body === undefined ? undefined : JSON.stringify(body),
      ...(next ? { next } : { cache: cache ?? 'no-store' }),
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please check your connection and try again.');
  }

  let json: Record<string, unknown> | null = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const message = (json?.error as string) || `Request failed (HTTP ${res.status}).`;
    throw new ApiError(res.status, message);
  }
  return (json ?? {}) as T;
}

export const errorMessage = (err: unknown, fallback = 'Something went wrong. Please try again.') =>
  err instanceof Error && err.message ? err.message : fallback;
