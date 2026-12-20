/**
 * Storefront + admin data access. All data comes from the aurum backend
 * (MongoDB); there is no local/mock fallback.
 */
import { Product, Coupon, Order, Review, SiteSettings, CustomerUser } from '@/types';
import { apiRequest } from '@/lib/api';

type Data<T> = { data: T };

// ---------------- PUBLIC: PRODUCTS / SETTINGS / REVIEWS ----------------
export async function getProducts(): Promise<Product[]> {
  try {
    return (await apiRequest<Data<Product[]>>('/products')).data || [];
  } catch (err) {
    console.error('Failed to load products:', err);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    return (await apiRequest<Data<Product>>(`/products/${encodeURIComponent(slug)}`)).data;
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

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const { data } = await apiRequest<Data<SiteSettings>>('/settings');
    return { ...DEFAULT_SITE_SETTINGS, ...data };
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
    await apiRequest<Data<Pick<Order, 'id' | 'order_status' | 'payment_status' | 'payment_method' | 'tracking_number' | 'created_at' | 'total' | 'items'>>>(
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
  updateOrder: async (id: string, patch: Partial<Pick<Order, 'order_status' | 'payment_status' | 'tracking_number'>>) =>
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

  uploadImage: async (dataUrl: string) =>
    (await apiRequest<{ url: string }>('/admin/upload', { method: 'POST', body: { image: dataUrl }, auth: 'admin' })).url,
};
