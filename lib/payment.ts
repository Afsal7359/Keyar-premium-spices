/**
 * Checkout: place an order on the backend (which prices it from the database)
 * and, for online payment, confirm the Razorpay result there.
 */
import { Order, ShippingAddress } from '@/types';
import { apiRequest } from '@/lib/api';

export interface PlaceOrderInput {
  customer: { name: string; email: string; phone: string };
  shipping_address: ShippingAddress;
  items: Array<{ productId: string; size: string; quantity: number }>;
  coupon_code?: string;
  payment_method: 'razorpay' | 'cod';
  /** Courier chosen at checkout; the backend checks it is enabled and prices it. */
  shipping_option_id?: string;
}

export interface PlaceOrderResult {
  order: Order;
  access_token: string;
  customer_token?: string | null;
  signed_in: boolean;
  login_required: boolean;
  razorpay?: { key: string; order_id: string; amount: number; currency: string };
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  return apiRequest<PlaceOrderResult>('/orders', { method: 'POST', body: input, auth: 'customer' });
}

export async function verifyRazorpayPayment(params: {
  order_id: string;
  access_token: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ order: Order; customer_token?: string | null }> {
  return apiRequest('/payment/verify', { method: 'POST', body: params });
}

/** Lets the order-success page show the order to the browser that placed it. */
export function rememberOrderAccess(orderId: string, token: string, loginRequired: boolean) {
  try {
    sessionStorage.setItem(`keyaar_order_${orderId}`, JSON.stringify({ token, loginRequired }));
  } catch {
    /* ignore */
  }
}
export function readOrderAccess(orderId: string): { token: string; loginRequired: boolean } | null {
  try {
    const raw = sessionStorage.getItem(`keyaar_order_${orderId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
