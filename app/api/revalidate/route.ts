import { revalidateTag } from 'next/cache';
import { API_BASE } from '@/lib/api';
import { CATALOG_TAG } from '@/lib/db';

/**
 * Called by the admin panel right after it saves products or site content, so
 * the cached storefront pages show the change on the very next visit instead
 * of after the 60s refresh. Only a signed-in admin may trigger it: the token
 * is checked by the backend.
 */
export async function POST(request: Request) {
  const auth = request.headers.get('authorization') || '';
  if (!/^Bearer \S+$/.test(auth)) return Response.json({ success: false }, { status: 401 });

  try {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: auth }, cache: 'no-store' });
    if (!res.ok) return Response.json({ success: false }, { status: 401 });
  } catch {
    return Response.json({ success: false, error: 'Backend unreachable' }, { status: 502 });
  }

  // expire: 0 → the next visitor gets fresh data, not the old cached page.
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return Response.json({ success: true });
}
