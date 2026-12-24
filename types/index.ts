export type PackSize = '50g' | '100g' | '250g' | '500g' | '1kg';

export interface SizePriceOption {
  size: string;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  scientific_name?: string;
  description: string;
  short_description?: string;
  category: string;
  origin: string;
  grade: string;
  harvest_year: string;
  aroma_notes: string[];
  sizes_prices: SizePriceOption[];
  images: string[];
  imageUrl?: string;
  is_featured: boolean;
  stock_status?: string;
  rating: number;
  review_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_value: number;
  is_active: boolean;
  usage_count?: number;
  expires_at?: string;
}

export interface ShippingAddress {
  street: string;
  apartment?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  shipping_address?: ShippingAddress;
  created_at?: string;
  email_verified?: boolean;
}

export interface Order {
  id: string;
  user_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  discount: number;
  coupon_code?: string;
  shipping_fee: number;
  shipping_method?: { id: string; name: string; eta?: string };
  courier?: string;
  tax: number;
  total: number;
  payment_method: 'razorpay' | 'cod';
  payment_status: 'pending' | 'paid' | 'failed';
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  order_status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  tracking_number?: string;
  confirmed_at?: string;
  created_at: string;
}

export interface Review {
  id: string;
  product_slug: string;
  author_name: string;
  rating: number;
  title?: string;
  comment: string;
  verified: boolean;
  created_at: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  eta: string;
  fee: number;
  /** Order subtotal at which this option ships free; 0 = never free. */
  free_above: number;
  enabled: boolean;
}

export interface SiteSettings {
  announcement_bar: string;
  free_shipping_threshold: number;
  shipping_fee: number;
  shipping_enabled: boolean;
  shipping_options: ShippingOption[];
  tax_rate: number;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image?: string;
  sensory_title?: string;
  sensory_subtitle?: string;
  sensory_image_1?: string;
  sensory_image_2?: string;
  sensory_image_3?: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  /** Google Maps link to the shop/office. */
  contact_map_url?: string;
  company_name?: string;
  fssai_license?: string;
  spices_board_reg?: string;
  cod_enabled?: boolean;
  craft_step_1_title: string;
  craft_step_1_desc: string;
  craft_step_2_title: string;
  craft_step_2_desc: string;
  craft_step_3_title: string;
  craft_step_3_desc: string;
  craft_step_4_title: string;
  craft_step_4_desc: string;
}

