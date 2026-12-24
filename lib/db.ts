/**
 * Storefront + admin data access. All data comes from the aurum backend
 * (MongoDB); there is no local/mock fallback.
 */
import { Product, Coupon, Order, Review, SiteSettings, CustomerUser } from '@/types';
import { apiRequest, tokens, API_BASE, ApiError } from '@/lib/api';

type Data<T> = { data: T };

export interface MediaItem {
  url: string;
  source: 'upload' | 'product' | 'site' | 'builtin';
  used_by: string[];
  created_at?: string;
}

// ---------------- PUBLIC: PRODUCTS / SETTINGS / REVIEWS ----------------
//
// Catalog data is read far more often than it changes, so:
//  - on the server, fetches are cached (ISR) under the 'catalog' tag and
//    refreshed every 60s or immediately when the admin saves (/api/revalidate);
//  - in the browser, one shared copy is kept in memory: concurrent callers
//    share a single request and later callers get it instantly, refreshed in
//    the background when older than CLIENT_FRESH_MS.
export const CATALOG_TAG = 'catalog';
export const CATALOG_REVALIDATE_SECONDS = 60;
const isServer = typeof window === 'undefined';
const serverCache = { next: { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [CATALOG_TAG] } };
const CLIENT_FRESH_MS = 30_000;

type Entry<T> = { value?: T; at: number; pending?: Promise<T> };
const clientCache = new Map<string, Entry<unknown>>();

function cachedClient<T>(key: string, load: () => Promise<T>): Promise<T> {
  const entry = clientCache.get(key) as Entry<T> | undefined;
  const refresh = () => {
    const pending = load()
      .then((value) => {
        clientCache.set(key, { value, at: Date.now() });
        return value;
      })
      .catch((err) => {
        const e = clientCache.get(key) as Entry<T> | undefined;
        if (e) e.pending = undefined;
        throw err;
      });
    clientCache.set(key, { ...(entry || { at: 0 }), pending });
    return pending;
  };
  if (entry?.value !== undefined) {
    if (Date.now() - entry.at > CLIENT_FRESH_MS && !entry.pending) refresh().catch(() => {});
    return Promise.resolve(entry.value);
  }
  return entry?.pending || refresh();
}

/** Seeds the browser cache with data the server already rendered. */
export function primeCatalog(data: { products?: Product[]; settings?: SiteSettings }) {
  if (isServer) return;
  const now = Date.now();
  if (data.products?.length && !clientCache.get('products')?.value) {
    clientCache.set('products', { value: data.products, at: now });
  }
  if (data.settings && !clientCache.get('settings')?.value) {
    clientCache.set('settings', { value: data.settings, at: now });
  }
}

/** Forget cached catalog data in this tab (after the admin saves). */
export function invalidateClientCatalog() {
  clientCache.clear();
}

/** Instant, synchronous read of what the browser already has (or undefined). */
export function peekProducts(): Product[] | undefined {
  return clientCache.get('products')?.value as Product[] | undefined;
}

async function fetchProducts(): Promise<Product[]> {
  return (await apiRequest<Data<Product[]>>('/products', isServer ? serverCache : {})).data || [];
}

export async function getProducts(): Promise<Product[]> {
  try {
    return isServer ? await fetchProducts() : await cachedClient('products', fetchProducts);
  } catch (err) {
    console.error('Failed to load products:', err);
    return [];
  }
}

export async function getProductBySlug(slug: string, { fresh = false } = {}): Promise<Product | null> {
  if (!isServer && !fresh) {
    const known = peekProducts()?.find((p) => p.slug === slug);
    if (known) return known;
  }
  try {
    return (
      await apiRequest<Data<Product>>(`/products/${encodeURIComponent(slug)}`, isServer ? serverCache : {})
    ).data;
  } catch {
    return null;
  }
}

/**
 * Shape-only fallback used while settings load or if the API is down. The
 * real content lives in the database and is edited in /admin → Content.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcement_bar: '',
  free_shipping_threshold: 999,
  shipping_fee: 99,
  shipping_enabled: true,
  shipping_options: [],
  tax_rate: 5,
  cod_enabled: true,
  hero_badge: '',
  hero_title: '',
  hero_subtitle: '',
  hero_image: '',
  sensory_title: '',
  sensory_subtitle: '',
  sensory_image_1: '',
  sensory_image_2: '',
  sensory_image_3: '',
  contact_email: '',
  contact_phone: '',
  contact_address: '',
  contact_map_url: '',
  company_name: '',
  fssai_license: '',
  spices_board_reg: '',
  craft_step_1_title: '',
  craft_step_1_desc: '',
  craft_step_2_title: '',
  craft_step_2_desc: '',
  craft_step_3_title: '',
  craft_step_3_desc: '',
  craft_step_4_title: '',
  craft_step_4_desc: '',
};

async function fetchSettings(): Promise<SiteSettings> {
  const { data } = await apiRequest<Data<SiteSettings>>('/settings', isServer ? serverCache : {});
  return { ...DEFAULT_SITE_SETTINGS, ...data };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return isServer ? await fetchSettings() : await cachedClient('settings', fetchSettings);
  } catch (err) {
    console.error('Failed to load site settings:', err);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getReviews(productSlug: string): Promise<Review[]> {
  try {
    return (await apiRequest<Data<Review[]>>(`/reviews/${encodeURIComponent(productSlug)}`)).data || [];
  } catch {
    return [];
  }
}

/** Requires a signed-in customer; the author name comes from their profile. */
export async function addReview(review: { product_slug: string; rating: number; comment: string; title?: string }) {
  return (await apiRequest<Data<Review>>('/reviews', { method: 'POST', body: review, auth: 'customer' })).data;
}

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ valid: boolean; coupon?: Coupon; discount: number; message: string }> {
  try {
    const res = await apiRequest<{ coupon: Coupon; discount: number }>('/coupons/validate', {
      method: 'POST',
      body: { code, subtotal },
    });
    return { valid: true, coupon: { ...res.coupon, id: res.coupon.code, is_active: true }, discount: res.discount, message: 'Coupon applied successfully!' };
  } catch (err) {
    return { valid: false, discount: 0, message: err instanceof Error ? err.message : 'Invalid coupon code.' };
  }
}

// ---------------- CUSTOMER ----------------
export async function getMyOrders(): Promise<Order[]> {
  return (await apiRequest<Data<Order[]>>('/customer/orders', { auth: 'customer' })).data || [];
}

export async function updateMyProfile(updates: Partial<CustomerUser>): Promise<CustomerUser> {
  return (await apiRequest<{ user: CustomerUser }>('/customer/me', { method: 'PUT', body: updates, auth: 'customer' })).user;
}

/** Order owner (signed in) or the browser that placed it (order access token). */
export async function getOrderById(id: string, accessToken?: string | null): Promise<Order | null> {
  try {
    const res = await apiRequest<Data<Order>>(`/orders/${encodeURIComponent(id)}`, {
      auth: 'customer',
      headers: accessToken ? { 'X-Order-Token': accessToken } : {},
    });
    return res.data;
  } catch {
    return null;
  }
}

export async function trackOrder(orderId: string, email: string) {
  return (
    await apiRequest<Data<Pick<Order, 'id' | 'order_status' | 'payment_status' | 'payment_method' | 'tracking_number' | 'courier' | 'created_at' | 'total' | 'items'>>>(
      '/orders/track',
      { method: 'POST', body: { order_id: orderId, email } }
    )
  ).data;
}

// ---------------- ADMIN (throw on failure so the UI can show the error) ----------------
export const adminApi = {
  getProducts: async () => (await apiRequest<Data<Product[]>>('/admin/products', { auth: 'admin' })).data,
  createProduct: async (p: Partial<Product>) =>
    (await apiRequest<Data<Product>>('/admin/products', { method: 'POST', body: p, auth: 'admin' })).data,
  updateProduct: async (id: string, p: Partial<Product>) =>
    (await apiRequest<Data<Product>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PUT', body: p, auth: 'admin' })).data,
  deleteProduct: (id: string) => apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: 'admin' }),

  getOrders: async () => (await apiRequest<Data<Order[]>>('/admin/orders', { auth: 'admin' })).data,
  updateOrder: async (
    id: string,
    patch: Partial<Pick<Order, 'order_status' | 'payment_status' | 'tracking_number' | 'courier'>>
  ) =>
    (await apiRequest<Data<Order>>(`/admin/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch, auth: 'admin' })).data,
  deleteOrder: (id: string) => apiRequest(`/admin/orders/${encodeURIComponent(id)}`, { method: 'DELETE', auth: 'admin' }),
  resendOrderEmails: (id: string) =>
    apiRequest(`/admin/orders/${encodeURIComponent(id)}/resend-emails`, { method: 'POST', auth: 'admin' }),

  getCoupons: async () => (await apiRequest<Data<Coupon[]>>('/admin/coupons', { auth: 'admin' })).data,
  createCoupon: async (c: Partial<Coupon>) =>
    (await apiRequest<Data<Coupon>>('/admin/coupons', { method: 'POST', body: c, auth: 'admin' })).data,
  updateCoupon: async (id: string, c: Partial<Coupon>) =>
    (await apiRequest<Data<Coupon>>(`/admin/coupons/${encodeURIComponent(id)}`, { method: 'PUT', body: c, auth: 'admin' })).data,
  deleteCoupon: (id: string) => apiRequest(`/admin/coupons/${encodeURIComponent(id)}`, { method: 'DELETE', auth: 'admin' }),

  saveSettings: async (s: Partial<SiteSettings>) =>
    (await apiRequest<Data<SiteSettings>>('/admin/settings', { method: 'PUT', body: s, auth: 'admin' })).data,

  sendTestEmail: () => apiRequest<{ message: string }>('/admin/email/test', { method: 'POST', auth: 'admin' }),

  /** Clears the storefront page cache so the change is visible right away. */
  refreshStorefront: () =>
    fetch('/api/revalidate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokens.admin() || ''}` },
    }).catch(() => undefined),

  getMedia: async () => (await apiRequest<Data<MediaItem[]>>('/admin/media', { auth: 'admin' })).data,
  removeMedia: (url: string) =>
    apiRequest(`/admin/media?url=${encodeURIComponent(url)}`, { method: 'DELETE', auth: 'admin' }),

  /** Uploads a data-URL image; onProgress gets 0–100 while the bytes are sent. */
  uploadImage: (dataUrl: string, onProgress?: (percent: number) => void) =>
    new Promise<string>((resolve, reject) => {
      // XHR (not fetch) because only XHR reports upload progress.
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/admin/upload`);
      xhr.setRequestHeader('Content-Type', 'application/json');
      const token = tokens.admin();
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        let json: { url?: string; error?: string } = {};
        try {
          json = JSON.parse(xhr.responseText);
        } catch {
          /* non-JSON */
        }
        if (xhr.status >= 200 && xhr.status < 300 && json.url) resolve(json.url);
        else reject(new ApiError(xhr.status, json.error || `Upload failed (HTTP ${xhr.status}).`));
      };
      xhr.onerror = () => reject(new ApiError(0, 'Could not reach the server. Please check your connection.'));
      xhr.send(JSON.stringify({ image: dataUrl }));
    }),
};
