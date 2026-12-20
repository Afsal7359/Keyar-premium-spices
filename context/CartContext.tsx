'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, Coupon, SiteSettings, ShippingOption } from '@/types';
import { activeShippingOptions, shippingFeeFor } from '@/lib/shipping';
import { validateCoupon, getSiteSettings, getProducts, primeCatalog } from '@/lib/db';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, size: string, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  shippingFee: number;
  /** Couriers the shopper can pick (empty when shipping is free / switched off). */
  shippingOptions: ShippingOption[];
  selectedShipping?: ShippingOption;
  setShippingOptionId: (id: string) => void;
  tax: number;
  grandTotal: number;
  freeShippingThreshold: number;
  freeShippingRemaining: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  settings: SiteSettings;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'keyaar_cart_items_v1';
const COUPON_STORAGE_KEY = 'keyaar_cart_coupon_v1';
const WISHLIST_STORAGE_KEY = 'keyaar_wishlist_v1';
const SHIPPING_STORAGE_KEY = 'keyaar_shipping_option_v1';

export function CartProvider({
  children,
  initialSettings,
  initialProducts,
}: {
  children: React.ReactNode;
  initialSettings: SiteSettings;
  initialProducts: Product[];
}) {
  // Hand the server-rendered catalog to the browser cache once, so pages and
  // the basket read it instantly instead of fetching it again.
  useState(() => primeCatalog({ products: initialProducts, settings: initialSettings }));
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [shippingOptionId, setShippingOptionIdState] = useState<string>('');
  const setShippingOptionId = (id: string) => {
    setShippingOptionIdState(id);
    try {
      localStorage.setItem(SHIPPING_STORAGE_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };
  // Load from local storage
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const storedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (storedCart) setItems(JSON.parse(storedCart));

        const storedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
        if (storedCoupon) setAppliedCoupon(JSON.parse(storedCoupon));

        const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (storedWishlist) setWishlist(JSON.parse(storedWishlist));

        const storedShipping = localStorage.getItem(SHIPPING_STORAGE_KEY);
        if (storedShipping) setShippingOptionIdState(storedShipping);
      } catch (e) {
        console.warn('Error loading cart state from localStorage:', e);
      }
      setHasLoadedStorage(true);
    }, 0);

    getSiteSettings().then(setSettings);
    return () => clearTimeout(timer);
  }, []);

  // Refresh saved basket lines against the live catalogue: current prices and
  // names, and drop products or pack sizes that no longer exist. The server
  // prices the order anyway; this keeps what the shopper sees honest.
  useEffect(() => {
    if (!hasLoadedStorage) return;
    let active = true;
    getProducts().then((products) => {
      if (!active || products.length === 0) return;
      setItems((prev) =>
        prev.flatMap((item) => {
          const product = products.find((p) => p.id === item.productId);
          const option = product?.sizes_prices?.find((s) => s.size === item.size);
          if (!product || !option) return [];
          return [{ ...item, name: product.name, slug: product.slug, price: option.price }];
        })
      );
    });
    return () => {
      active = false;
    };
  }, [hasLoadedStorage]);

  // Save to local storage
  useEffect(() => {
    if (!hasLoadedStorage) return; // never overwrite saved state before it was read
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Error saving cart to localStorage:', e);
    }
  }, [items, hasLoadedStorage]);

  useEffect(() => {
    if (!hasLoadedStorage) return; // never overwrite saved state before it was read
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Error saving coupon to localStorage:', e);
    }
  }, [appliedCoupon, hasLoadedStorage]);

  useEffect(() => {
    if (!hasLoadedStorage) return; // never overwrite saved state before it was read
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (e) {
      console.warn('Error saving wishlist to localStorage:', e);
    }
  }, [wishlist, hasLoadedStorage]);

  const addItem = (product: Product, size: string, quantity = 1) => {
    const sizeOption = (product.sizes_prices || []).find((s) => s.size === size) || product.sizes_prices?.[0];
    const itemId = `${product.id}-${size}`;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === itemId);
      if (existing) {
        return prev.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          size: sizeOption.size,
          price: sizeOption.price,
          quantity,
          image: product.images?.[0] || (product as unknown as { imageUrl?: string }).imageUrl || '/images/spices/cardamom.jpg',
        },
      ];
    });

    // Cart drawer only opens when the user clicks the cart icon
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Calculations
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Same rules the backend applies when it prices the order (settings in the DB).
  // The chosen courier falls back to the first one if it was switched off.
  const shippingOptions = activeShippingOptions(settings);
  const selectedShipping = shippingOptions.find((o) => o.id === shippingOptionId) || shippingOptions[0];
  const shippingFee = shippingFeeFor(selectedShipping, subtotal);
  // 0 = no "spend ₹X more for free shipping" bar for this option.
  const freeShippingThreshold = Number(selectedShipping?.free_above) || 0;
  const freeShippingRemaining = freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - subtotal) : 0;

  let discount = 0;
  if (appliedCoupon && subtotal > 0) {
    if (subtotal >= appliedCoupon.min_order_value) {
      if (appliedCoupon.discount_type === 'percentage') {
        discount = Math.round(((subtotal * appliedCoupon.discount_value) / 100) * 100) / 100;
      } else {
        discount = Math.min(appliedCoupon.discount_value, subtotal);
      }
    }
  }

  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Math.round(((taxableAmount * (Number(settings.tax_rate) || 0)) / 100) * 100) / 100;
  const grandTotal = Math.round((taxableAmount + tax + shippingFee) * 100) / 100;

  const applyCoupon = async (code: string) => {
    if (!code.trim()) {
      return { success: false, message: 'Please enter a coupon code' };
    }
    const result = await validateCoupon(code, subtotal);
    if (result.valid && result.coupon) {
      setAppliedCoupon(result.coupon);
      return { success: true, message: result.message };
    }
    return { success: false, message: result.message };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
        totalItems,
        subtotal,
        discount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        shippingFee,
        shippingOptions,
        selectedShipping,
        setShippingOptionId,
        tax,
        grandTotal,
        freeShippingThreshold,
        freeShippingRemaining,
        wishlist,
        toggleWishlist,
        isInWishlist,
        settings,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
