import { Product, Coupon, Order, Review, SiteSettings, CustomerUser } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/aurum/api';
const ADMIN_TOKEN_KEY = 'aurum_admin_jwt';

const STORAGE_KEYS = {
  PRODUCTS: 'keyaar_products_v1',
  COUPONS: 'keyaar_coupons_v1',
  ORDERS: 'keyaar_orders_v1',
  CUSTOMERS: 'keyaar_customers_v1',
  CURRENT_USER: 'keyaar_current_user',
  REVIEWS: 'keyaar_reviews_v1',
  SITE_SETTINGS: 'keyaar_site_settings_v1',
};

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem(ADMIN_TOKEN_KEY) : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch {
    return null;
  }
}

function getLocalItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

// ---------------- PRODUCTS ----------------
export async function getProducts(): Promise<Product[]> {
  const remote = await apiFetch<Product[]>('/products');
  return remote || [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const remote = await apiFetch<Product>(`/products/${encodeURIComponent(slug)}`);
  if (remote) return remote;
  const products = await getProducts();
  return products.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function saveProduct(product: Partial<Product>): Promise<Product> {
  const saved = await apiFetch<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
  if (saved) return saved;

  const products = await getProducts();
  const id = product.id || `prod_${Date.now()}`;
  const newProduct = { ...product, id } as Product;
  const idx = products.findIndex((p) => p.id === id);
  if (idx >= 0) products[idx] = { ...products[idx], ...newProduct };
  else products.unshift(newProduct);
  setLocalItem(STORAGE_KEYS.PRODUCTS, products);
  return newProduct;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const res = await apiFetch<{ success: boolean }>(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (res) return true;
  const products = await getProducts();
  setLocalItem(STORAGE_KEYS.PRODUCTS, products.filter((p) => p.id !== id));
  return true;
}

// ---------------- COUPONS ----------------
export async function getCoupons(): Promise<Coupon[]> {
  const remote = await apiFetch<Coupon[]>('/coupons');
  return remote || [];
}

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ valid: boolean; coupon?: Coupon; discount: number; message: string }> {
  const coupons = await getCoupons();
  const found = coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.is_active);
  if (!found) return { valid: false, discount: 0, message: 'Invalid or expired coupon code.' };
  if (found.min_order_value && subtotal < found.min_order_value) {
    return { valid: false, discount: 0, message: `Minimum order of ₹${found.min_order_value} required.` };
  }
  const discount =
    found.discount_type === 'percentage'
      ? Math.round((subtotal * found.discount_value) / 100)
      : found.discount_value;
  return { valid: true, coupon: found, discount, message: 'Coupon applied successfully!' };
}

export async function saveCoupon(coupon: Partial<Coupon>): Promise<Coupon> {
  const saved = await apiFetch<Coupon>('/coupons', {
    method: 'POST',
    body: JSON.stringify(coupon),
  });
  if (saved) return saved;
  const coupons = await getCoupons();
  const newCoupon = { ...coupon, id: coupon.id || `cpn_${Date.now()}` } as Coupon;
  coupons.unshift(newCoupon);
  setLocalItem(STORAGE_KEYS.COUPONS, coupons);
  return newCoupon;
}

// ---------------- ORDERS ----------------
export async function getOrders(): Promise<Order[]> {
  const remote = await apiFetch<Order[]>('/orders');
  return remote || [];
}

export async function getOrderById(id: string): Promise<Order | null> {
  const remote = await apiFetch<Order>(`/orders/${encodeURIComponent(id)}`);
  if (remote) return remote;
  const orders = await getOrders();
  return orders.find((o) => o.id === id) || null;
}

export async function createOrder(orderData: Partial<Order>): Promise<Order> {
  const saved = await apiFetch<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
  if (saved) return saved;
  const orders = await getOrders();
  const newOrder = {
    ...orderData,
    id: orderData.id || `ORD-${Date.now()}`,
    created_at: new Date().toISOString(),
  } as Order;
  orders.unshift(newOrder);
  setLocalItem(STORAGE_KEYS.ORDERS, orders);
  return newOrder;
}

export async function getOrdersByCustomerEmail(email: string): Promise<Order[]> {
  const orders = await getOrders();
  return orders.filter((o) => o.customer_email?.toLowerCase() === email.toLowerCase());
}

export async function updateOrderStatus(orderId: string, status: Order['order_status']): Promise<boolean> {
  const res = await apiFetch<Order>(`/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  if (res) return true;
  const orders = await getOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx >= 0) {
    orders[idx].order_status = status;
    setLocalItem(STORAGE_KEYS.ORDERS, orders);
  }
  return true;
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  const res = await apiFetch<{ success: boolean }>(`/orders/${encodeURIComponent(orderId)}`, {
    method: 'DELETE',
  });
  if (res) return true;
  const orders = await getOrders();
  setLocalItem(STORAGE_KEYS.ORDERS, orders.filter((o) => o.id !== orderId));
  return true;
}

// ---------------- CUSTOMERS ----------------
export async function getCustomers(): Promise<CustomerUser[]> {
  return getLocalItem<CustomerUser[]>(STORAGE_KEYS.CUSTOMERS, []);
}

export async function getCustomerByEmail(email: string): Promise<CustomerUser | null> {
  const customers = await getCustomers();
  return customers.find((c) => c.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function createOrUpdateCustomer(customerData: {
  name: string;
  email: string;
  phone?: string;
  address?: unknown;
  shipping_address?: unknown;
}): Promise<CustomerUser> {
  const saved = await apiFetch<CustomerUser>('/customers', {
    method: 'POST',
    body: JSON.stringify(customerData),
  });
  if (saved) return saved;
  const customers = await getCustomers();
  const newCustomer = { ...customerData, id: `cust_${Date.now()}` } as unknown as CustomerUser;
  customers.push(newCustomer);
  setLocalItem(STORAGE_KEYS.CUSTOMERS, customers);
  return newCustomer;
}

// ---------------- REVIEWS ----------------
export async function getReviews(productSlug: string): Promise<Review[]> {
  const remote = await apiFetch<Review[]>(`/reviews/${encodeURIComponent(productSlug)}`);
  return remote || [];
}

export async function addReview(review: Partial<Review>): Promise<Review> {
  const saved = await apiFetch<Review>('/reviews', {
    method: 'POST',
    body: JSON.stringify(review),
  });
  if (saved) return saved;
  const reviews = getLocalItem<Review[]>(STORAGE_KEYS.REVIEWS, []);
  const newReview = { ...review, id: `rev_${Date.now()}`, created_at: new Date().toISOString() } as Review;
  reviews.unshift(newReview);
  setLocalItem(STORAGE_KEYS.REVIEWS, reviews);
  return newReview;
}

// ---------------- SITE SETTINGS ----------------
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcement_bar: 'Complimentary Nitrogen-Shield Freshness Pouch on all orders across India',
  free_shipping_threshold: 999,
  hero_badge: 'Direct Terroir Sourcing • Kerala, India',
  hero_title: 'Single-Origin Whole Spices, Graded by Hand & Sealed Fresh',
  hero_subtitle:
    'We source exclusively from micro-plantations in the High Ranges of Kerala. Each spice is harvested mature, cold-graded, and hermetically sealed to preserve volatile essential oils.',
  hero_image: '/images/spices/cardamom.jpg',
  sensory_title: 'The Sensory Dimension',
  sensory_subtitle: 'Aromatic purity, cold-graded texture, and vibrant essential oils.',
  sensory_image_1: '/images/spices/cardamom.jpg',
  sensory_image_2: '/images/spices/pepper.jpg',
  sensory_image_3: '/images/spices/clove.jpg',
  contact_email: 'concierge@keyaarspices.com',
  contact_phone: '+91 98470 12345',
  contact_address: 'Estate Office, Vandanmedu, Idukki District, Kerala — 685551, India',
  company_name: 'Keyaar Plantations & Spices LLP',
  fssai_license: '11323999000124',
  spices_board_reg: 'CS/K1290/2024',
  craft_step_1_title: 'Picked Ripe',
  craft_step_1_desc:
    'Pods, berries and buds are harvested exclusively when their essential oils and terpenes are at absolute seasonal saturation.',
  craft_step_2_title: 'Graded by Eye & Sieve',
  craft_step_2_desc:
    'Every batch is mechanically vibrated through calibrated sieves (e.g. 8mm+ for cardamom) then visually inspected by heritage graders.',
  craft_step_3_title: 'Sun-Dried & Flushed',
  craft_step_3_desc:
    'Slowly dried at regulated moisture levels and sealed with pure food-grade nitrogen to eliminate volatile oxidation.',
  craft_step_4_title: 'Direct from Kerala',
  craft_step_4_desc:
    'No middle auctions, no sitting in damp warehouses for months. Dispatched straight from estate packing houses to your door.',
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const remote = await apiFetch<SiteSettings>('/settings');
  if (remote) return { ...DEFAULT_SITE_SETTINGS, ...remote };
  return getLocalItem<SiteSettings>(STORAGE_KEYS.SITE_SETTINGS, DEFAULT_SITE_SETTINGS);
}

export async function saveSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const updated: SiteSettings = { ...current, ...settings };
  await apiFetch<SiteSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(updated),
  });
  setLocalItem(STORAGE_KEYS.SITE_SETTINGS, updated);
  return updated;
}
