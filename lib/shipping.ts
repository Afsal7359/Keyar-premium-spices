/**
 * Delivery options (couriers) and their charges. Mirrors resolveShipping() in
 * the backend's pricingService, which is what actually prices the order.
 */
import { ShippingOption, SiteSettings } from '@/types';

/** Couriers the customer can choose from right now. Empty = shipping is free. */
export function activeShippingOptions(settings: SiteSettings): ShippingOption[] {
  if (settings.shipping_enabled === false) return [];
  return (settings.shipping_options || []).filter((o) => o.enabled);
}

/** Charge for one option on this subtotal (free above its threshold). */
export function shippingFeeFor(option: ShippingOption | undefined, subtotal: number): number {
  if (!option || subtotal === 0) return 0;
  if (Number(option.free_above) > 0 && subtotal >= Number(option.free_above)) return 0;
  return Number(option.fee) || 0;
}

/** Short storefront line about shipping, e.g. "Free shipping on ₹999+". */
export function shippingHeadline(settings: SiteSettings): string {
  const options = activeShippingOptions(settings);
  if (options.length === 0) return 'Free shipping on every order';
  if (options.some((o) => Number(o.fee) === 0)) return 'Free shipping available';
  const thresholds = options.map((o) => Number(o.free_above)).filter((n) => n > 0);
  if (thresholds.length) return `Free shipping on ₹${Math.min(...thresholds)}+`;
  return `Shipping from ₹${Math.min(...options.map((o) => Number(o.fee) || 0))}`;
}
