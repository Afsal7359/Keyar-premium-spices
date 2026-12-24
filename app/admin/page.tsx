'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Truck,
  Package,
  ShoppingBag,
  Tag,
  Plus,
  Trash2,
  Edit3,
  Check,
  ExternalLink,
  Shield,
  Upload,
  ShieldAlert,
  TrendingUp,
  LogOut,
  Lock,
  Eye,
  EyeOff,
  Globe,
  AlertCircle,
  AlertTriangle,
  Save,
  Search,
  X,
} from 'lucide-react';
import { Product, Order, Coupon, SizePriceOption, SiteSettings } from '@/types';
import { adminApi, getSiteSettings, DEFAULT_SITE_SETTINGS, invalidateClientCatalog } from '@/lib/db';
import ImagePicker from '@/components/admin/ImagePicker';
import ShippingSettingsEditor from '@/components/admin/ShippingSettingsEditor';
import { API_BASE, ApiError, tokens, errorMessage } from '@/lib/api';
const LOCKOUT_KEY = 'keyaar_admin_lockout_v1';

export default function AdminPage() {
  // ---------------- AUTHENTICATION & SECURITY STATE ----------------
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginAttempts, setLoginAttempts] = useState(0);

  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const lockoutTime = localStorage.getItem(LOCKOUT_KEY);
      if (lockoutTime) {
        const remaining = Math.ceil((parseInt(lockoutTime, 10) - Date.now()) / 1000);
        return Math.max(0, remaining);
      }
    } catch {
      return 0;
    }
    return 0;
  });
  const isLockedOut = lockoutSeconds > 0;

  // ---------------- DASHBOARD DATA STATE ----------------
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'content' | 'shipping' | 'coupons'>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [searchQuery, setSearchQuery] = useState('');

  // ---------------- PRODUCT MODAL STATE (ADD & EDIT) ----------------
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    slug: '',
    scientific_name: '',
    short_description: '',
    description: '',
    category: 'Whole Spices',
    origin: 'Idukki Mist Hills, Kerala',
    grade: 'Grade A+ Super Bold',
    harvest_year: '2026 Reserve',
    aroma_notes_str: 'Citrus, Eucalyptus, Sweet',
    images: [] as string[],
    is_featured: true,
    stock_status: 'In Stock',
    sizes_prices: [
      { size: '50g', price: 300, stock: 50 },
      { size: '100g', price: 550, stock: 50 },
      { size: '250g', price: 1300, stock: 25 },
      { size: '500g', price: 2500, stock: 15 },
      { size: '1kg', price: 4800, stock: 10 },
    ] as SizePriceOption[],
  });

  // Image uploads in flight: Save buttons stay disabled until they finish.
  // Progress (0–100) of every upload in flight, keyed by upload id.
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const uploadValues = Object.values(uploadProgress);
  const isUploading = uploadValues.length > 0;
  const uploadPercent = isUploading ? Math.round(uploadValues.reduce((a, b) => a + b, 0) / uploadValues.length) : 0;

  const busyClass = isUploading ? ' btn-busy' : '';
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [trackingDraft, setTrackingDraft] = useState('');
  const [courierDraft, setCourierDraft] = useState('');

  // ---------------- COUPON MODAL STATE ----------------
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: 10,
    min_order_value: 499,
  });

  // ---------------- ORDER DETAIL MODAL STATE ----------------
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // ---------------- TOAST FEEDBACK ----------------
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastKind, setToastKind] = useState<'success' | 'warning'>('success');
  const toastTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string, kind: 'success' | 'warning' = 'success') => {
    setToastMsg(msg);
    setToastKind(kind);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3500);
  };

  // Latest upload state for event handlers (never a stale render's copy).
  const uploadStateRef = React.useRef({ isUploading, uploadPercent });
  React.useEffect(() => {
    uploadStateRef.current = { isUploading, uploadPercent };
  }, [isUploading, uploadPercent]);

  /**
   * Guard for actions that must wait for image uploads (save, close, publish).
   * Returns true (and warns) when the click has to be ignored.
   */
  const blockedByUpload = (e?: React.SyntheticEvent) => {
    const { isUploading: busy, uploadPercent: pct } = uploadStateRef.current;
    if (!busy) return false;
    e?.preventDefault();
    e?.stopPropagation();
    showToast(`Image is still uploading (${pct}%). Please wait until it finishes.`, 'warning');
    return true;
  };

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(LOCKOUT_KEY);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  // Check existing JWT session on mount
  useEffect(() => {
    let active = true;
    const token = tokens.admin();
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAuthChecking(false);
      return;
    }
    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setIsAuthenticated(true);
        } else {
          tokens.setAdmin(null);
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setIsAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Handle Login submission with backend JWT Auth + rate limiting
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (isLockedOut) {
      setLoginError(`Security Lockout active: Please wait ${lockoutSeconds} seconds before re-attempting.`);
      return;
    }

    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanPassword = loginPassword;

    setIsLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      });
      const data = await res.json();

      if (res.status === 403 || res.status === 429) {
        setLoginError(data?.error || 'Sign-in refused.');
        return;
      }
      if (!res.ok || !data.token) {
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);

        if (newAttempts >= 5) {
          // eslint-disable-next-line react-hooks/purity -- runs in the login submit handler, not during render
          const lockoutUntil = Date.now() + 60 * 1000;
          localStorage.setItem(LOCKOUT_KEY, lockoutUntil.toString());
          setLockoutSeconds(60);
          setLoginError('Too many failed authorization attempts. System locked for 60 seconds.');
        } else {
          setLoginError(data?.error || `Invalid credentials. (${5 - newAttempts} attempts remaining)`);
        }
        return;
      }

      tokens.setAdmin(data.token);
      setIsAuthenticated(true);
      setLoginAttempts(0);
      showToast('Master Vault Authenticated Successfully');
    } catch {
      setLoginError('Unable to reach authentication server.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    tokens.setAdmin(null);
    setIsAuthenticated(false);
    showToast('Secure Session Terminated');
  };

  // ---------------- LOAD DATA ----------------
  // Any admin call that fails with 401 means the session expired.
  const handleApiError = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 401) {
      tokens.setAdmin(null);
      setIsAuthenticated(false);
      setLoginError('Your session expired. Please sign in again.');
      return;
    }
    showToast(errorMessage(err, fallback));
  };

  const loadAll = () =>
    Promise.all([adminApi.getProducts(), adminApi.getOrders(), adminApi.getCoupons(), getSiteSettings()]);

  const refreshData = async () => {
    try {
      const [pList, oList, cList, sSettings] = await loadAll();
      setProducts(pList);
      setOrders(oList);
      setCoupons(cList);
      setSiteSettings(sSettings);
    } catch (e) {
      handleApiError(e, 'Failed to load admin data.');
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoadingData(true);
    loadAll()
      .then(([pList, oList, cList, sSettings]) => {
        if (active) {
          setProducts(pList);
          setOrders(oList);
          setCoupons(cList);
          setSiteSettings(sSettings);
        }
      })
      .catch((e) => active && handleApiError(e, 'Failed to load admin data.'))
      .finally(() => {
        if (active) setIsLoadingData(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // ---------------- IMAGE UPLOAD (resized in the browser, signed via backend) ----------------
  const MAX_SOURCE_BYTES = 20 * 1024 * 1024; // originals up to 20MB; they are resized before upload

  // Resize to max 1600px and re-encode as JPEG so phone photos upload fast.
  const compressImage = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Your browser cannot process images'));
        ctx.fillStyle = '#ffffff'; // transparent PNGs get a white background
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (dataUrl.length > 3_500_000) dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('That file is not a readable image'));
      };
      img.src = objectUrl;
    });

  /** Uploads one image and returns its URL. Throws with a readable message. */
  const uploadImage = async (file: File): Promise<string> => {
    if (!file.type.startsWith('image/')) throw new Error('Only image files can be uploaded');
    if (file.size > MAX_SOURCE_BYTES) {
      throw new Error(`Image is ${(file.size / (1024 * 1024)).toFixed(1)}MB; the limit is 20MB`);
    }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const setPct = (pct: number) => setUploadProgress((prev) => ({ ...prev, [id]: pct }));
    setPct(2);
    try {
      const dataUrl = await compressImage(file); // resizing: first 10%
      setPct(10);
      // sending: 10–95%, then Cloudinary finishes: 100%
      const url = await adminApi.uploadImage(dataUrl, (p) => setPct(10 + Math.round(p * 0.85)));
      setPct(100);
      return url;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) handleApiError(err, 'Session expired');
      throw new Error(errorMessage(err, 'Upload failed'));
    } finally {
      setUploadProgress((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  // Product picker: returns null on failure after showing a toast.
  const uploadProductImage = async (file: File): Promise<string | null> => {
    try {
      return await uploadImage(file);
    } catch (err) {
      showToast(errorMessage(err, 'Upload failed'));
      throw err;
    }
  };

  const handleSiteImageUpload = async (
    field: 'hero_image' | 'sensory_image_1' | 'sensory_image_2' | 'sensory_image_3',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const url = await uploadImage(file);
      setSiteSettings((prev) => ({ ...prev, [field]: url }));
      showToast('Image uploaded — remember to save settings');
    } catch (err) {
      showToast(errorMessage(err, 'Upload failed'));
    }
  };

  // ---------------- PRODUCT HANDLERS ----------------
  const openAddProductModal = () => {
    setEditingProductId(null);
    setProductForm({
      name: '',
      slug: '',
      scientific_name: '',
      short_description: '',
      description: '',
      category: 'Whole Spices',
      origin: 'Idukki Mist Hills, Kerala',
      grade: 'Grade A+ Super Bold',
      harvest_year: '2026 Reserve',
      aroma_notes_str: 'Citrus, Eucalyptus, Sweet Flora',
      images: [],
      is_featured: true,
      stock_status: 'In Stock',
      sizes_prices: [
        { size: '50g', price: 300, stock: 50 },
        { size: '100g', price: 550, stock: 50 },
        { size: '250g', price: 1300, stock: 25 },
        { size: '500g', price: 2500, stock: 15 },
        { size: '1kg', price: 4800, stock: 10 },
      ],
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      slug: product.slug,
      scientific_name: product.scientific_name || '',
      short_description: product.short_description || '',
      description: product.description || '',
      category: product.category || 'Whole Spices',
      origin: product.origin || '',
      grade: product.grade || '',
      harvest_year: product.harvest_year || '',
      aroma_notes_str: (product.aroma_notes || []).join(', '),
      images: product.images?.length ? [...product.images] : product.imageUrl ? [product.imageUrl] : [],
      is_featured: product.is_featured,
      stock_status: product.stock_status || 'In Stock',
      sizes_prices:
        product.sizes_prices && product.sizes_prices.length > 0
          ? JSON.parse(JSON.stringify(product.sizes_prices))
          : [
              { size: '50g', price: 300, stock: 50 },
              { size: '100g', price: 550, stock: 50 },
              { size: '250g', price: 1300, stock: 25 },
            ],
    });
    setIsProductModalOpen(true);
  };

  // Add a new pack size row
  const addSizeOption = () => {
    setProductForm((prev) => ({
      ...prev,
      sizes_prices: [...prev.sizes_prices, { size: 'Custom', price: 500, stock: 20 }],
    }));
  };

  // Update a pack size row
  const updateSizeOption = (index: number, field: keyof SizePriceOption, value: string | number) => {
    setProductForm((prev) => {
      const updated = [...prev.sizes_prices];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sizes_prices: updated };
    });
  };

  // Remove a pack size row
  const removeSizeOption = (index: number) => {
    if (productForm.sizes_prices.length <= 1) {
      showToast('A spice must have at least one pack size option');
      return;
    }
    setProductForm((prev) => ({
      ...prev,
      sizes_prices: prev.sizes_prices.filter((_, i) => i !== index),
    }));
  };

  // Save product (Add or Edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showToast('Please enter a product title');
      return;
    }
    if (blockedByUpload()) return;
    if (productForm.images.length === 0) {
      showToast('Add at least one product image');
      return;
    }

    const aromaNotes = productForm.aroma_notes_str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const generatedSlug = productForm.slug.trim()
      ? productForm.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const productPayload: Partial<Product> = {
      name: productForm.name.trim(),
      slug: generatedSlug,
      scientific_name: productForm.scientific_name.trim(),
      short_description: productForm.short_description.trim(),
      description: productForm.description.trim(),
      category: productForm.category,
      origin: productForm.origin.trim(),
      grade: productForm.grade.trim(),
      imageUrl: productForm.images[0],
      harvest_year: productForm.harvest_year.trim(),
      aroma_notes: aromaNotes.length > 0 ? aromaNotes : ['Single-Origin', 'Reserve'],
      sizes_prices: productForm.sizes_prices.map((sp) => ({
        size: String(sp.size).trim(),
        price: Number(sp.price),
        stock: Number(sp.stock),
      })),
      images: productForm.images,
      is_featured: productForm.is_featured,
      stock_status: productForm.stock_status,
    };

    setIsSavingProduct(true);
    try {
      if (editingProductId) await adminApi.updateProduct(editingProductId, productPayload);
      else await adminApi.createProduct(productPayload);
      adminApi.refreshStorefront();
      await refreshData();
      setIsProductModalOpen(false);
      showToast(editingProductId ? `Updated ${productForm.name}` : `Created ${productForm.name}`);
    } catch (err) {
      handleApiError(err, 'Could not save the product.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (confirm(`Permanently remove "${name}" from Keyaar Catalog?`)) {
      try {
        await adminApi.deleteProduct(id);
        adminApi.refreshStorefront();
        await refreshData();
        showToast(`Deleted ${name}`);
      } catch (err) {
        handleApiError(err, 'Could not delete the product.');
      }
    }
  };

  // ---------------- ORDER HANDLERS ----------------
  const handleOrderUpdate = async (
    orderId: string,
    patch: Partial<Pick<Order, 'order_status' | 'payment_status' | 'tracking_number' | 'courier'>>,
    message: string
  ) => {
    try {
      const updated = await adminApi.updateOrder(orderId, patch);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder(updated);
      showToast(message);
    } catch (err) {
      handleApiError(err, 'Could not update the order.');
    }
  };

  const handleStatusChange = (orderId: string, newStatus: Order['order_status']) =>
    handleOrderUpdate(orderId, { order_status: newStatus }, `Order status updated to ${newStatus}`);

  const handleResendEmails = async (orderId: string) => {
    try {
      await adminApi.resendOrderEmails(orderId);
      showToast('Confirmation emails sent to the customer and admin');
    } catch (err) {
      handleApiError(err, 'Could not send the emails.');
    }
  };

  const handleTestEmail = async () => {
    try {
      const res = await adminApi.sendTestEmail();
      showToast(res.message || 'Test email sent');
    } catch (err) {
      handleApiError(err, 'Test email failed.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (confirm(`Delete Order ${orderId}? This cannot be undone.`)) {
      try {
        await adminApi.deleteOrder(orderId);
        await refreshData();
        if (selectedOrder?.id === orderId) setSelectedOrder(null);
        showToast(`Order ${orderId} removed`);
      } catch (err) {
        handleApiError(err, 'Could not delete the order.');
      }
    }
  };

  // ---------------- COUPON HANDLERS ----------------
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;

    try {
      await adminApi.createCoupon({
        code: couponForm.code.trim().toUpperCase(),
        discount_type: couponForm.discount_type,
        discount_value: Number(couponForm.discount_value),
        min_order_value: Number(couponForm.min_order_value),
        is_active: true,
      });
      await refreshData();
      setIsAddCouponOpen(false);
      setCouponForm({ code: '', discount_type: 'percentage', discount_value: 10, min_order_value: 499 });
      showToast(`Created coupon ${couponForm.code.toUpperCase()}`);
    } catch (err) {
      handleApiError(err, 'Could not create the coupon.');
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    try {
      await adminApi.updateCoupon(coupon.id, { is_active: !coupon.is_active });
      await refreshData();
      showToast(`${coupon.code} ${coupon.is_active ? 'deactivated' : 'activated'}`);
    } catch (err) {
      handleApiError(err, 'Could not update the coupon.');
    }
  };

  const handleDeleteCoupon = async (coupon: Coupon) => {
    if (!confirm(`Delete coupon ${coupon.code}?`)) return;
    try {
      await adminApi.deleteCoupon(coupon.id);
      await refreshData();
      showToast(`Deleted coupon ${coupon.code}`);
    } catch (err) {
      handleApiError(err, 'Could not delete the coupon.');
    }
  };

  // ---------------- SITE SETTINGS CMS HANDLER ----------------
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (blockedByUpload()) return;
    try {
      setSiteSettings(await adminApi.saveSettings(siteSettings));
      invalidateClientCatalog();
      adminApi.refreshStorefront();
      showToast('Storefront content and settings updated live!');
    } catch (err) {
      handleApiError(err, 'Could not save settings.');
    }
  };

  // Shipping tab saves only its own keys, so unsaved CMS edits are untouched.
  const handleSaveShipping = async (draft: Pick<SiteSettings, 'shipping_enabled' | 'shipping_options'>) => {
    try {
      const saved = await adminApi.saveSettings(draft);
      setSiteSettings((prev) => ({ ...prev, shipping_enabled: saved.shipping_enabled, shipping_options: saved.shipping_options }));
      invalidateClientCatalog();
      adminApi.refreshStorefront();
      showToast('Shipping & courier settings saved');
      return true;
    } catch (err) {
      handleApiError(err, 'Could not save shipping settings.');
      return false;
    }
  };

  // Calculations for overview
  const totalRevenue = orders.reduce((sum, o) => sum + (o.payment_status === 'paid' ? o.total : 0), 0);
  const pendingOrders = orders.filter((o) => o.order_status === 'Pending' || o.order_status === 'Processing').length;

  // Filtered Products
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.origin.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ---------------- 1. AUTHENTICATION GATE SCREEN ----------------
  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(ellipse at 50% 30%, #102a18 0%, #07130b 80%)',
          padding: '24px',
          fontFamily: 'var(--font-sans)',
        }}
      >
        <div
          className="card-luxury"
          style={{
            maxWidth: '460px',
            width: '100%',
            padding: '40px 32px',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 30px var(--gold-glow)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            position: 'relative',
          }}
        >
          {/* Brand & Security Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <Image
                src="/images/logo-gold.png"
                alt="Keyaar Premium Spices"
                width={170}
                height={55}
                priority
                style={{
                  objectFit: 'contain',
                  height: '46px',
                  width: 'auto',
                  filter: 'drop-shadow(0 2px 10px rgba(212, 175, 55, 0.4))',
                }}
              />
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: 'rgba(212, 175, 55, 0.1)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                color: 'var(--gold-light)',
                fontSize: '0.78rem',
                fontFamily: 'var(--font-cond)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              <Lock size={12} /> Secure Merchant Vault • TLS 1.3
            </div>
            <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)' }}>
              Administrator Authorization
            </h1>
            <p style={{ color: 'var(--mute)', fontSize: '0.86rem', marginTop: '6px' }}>
              Restricted portal. Direct cryptographic credentials required.
            </p>
          </div>

          {/* Lockout Warning */}
          {isLockedOut && (
            <div
              style={{
                background: 'rgba(220, 38, 38, 0.2)',
                border: '1px solid rgba(220, 38, 38, 0.5)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#fca5a5',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              <ShieldAlert size={20} />
              <div>
                <strong>Security Lockout Engaged</strong>
                <div>Cooldown timer: {lockoutSeconds}s remaining</div>
              </div>
            </div>
          )}

          {/* Login Error */}
          {loginError && !isLockedOut && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#f87171',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              <AlertCircle size={18} />
              <span>{loginError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  color: 'var(--ivory)',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-cond)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Administrator Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@keyaarspices.com"
                required
                disabled={isLockedOut}
                className="input-field"
                style={{ fontSize: '0.92rem' }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  color: 'var(--ivory)',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-cond)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Master Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  disabled={isLockedOut}
                  className="input-field"
                  style={{ fontSize: '0.92rem', paddingRight: '40px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--mute)',
                  }}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLockedOut || isLoggingIn}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                marginTop: '8px',
                fontSize: '1rem',
                fontWeight: 600,
                opacity: isLockedOut || isLoggingIn ? 0.6 : 1,
                cursor: isLockedOut || isLoggingIn ? 'not-allowed' : 'pointer',
              }}
            >
              <Shield size={16} /> {isLoggingIn ? 'Authenticating...' : 'Authenticate & Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------- 2. AUTHENTICATED DASHBOARD ----------------
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        color: 'var(--ivory)',
        fontFamily: 'var(--font-sans)',
        paddingBottom: '80px',
      }}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 100,
            background:
              toastKind === 'warning' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, var(--gold), #bd962c)',
            color: '#120e03',
            padding: '14px 24px',
            borderRadius: '12px',
            fontWeight: 600,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'fadeIn 0.25s ease',
          }}
        >
          {toastKind === 'warning' ? <AlertTriangle size={18} /> : <Check size={18} />} {toastMsg}
        </div>
      )}

      {/* Top Header */}
      <header
        style={{
          borderBottom: '1px solid var(--line)',
          background: 'rgba(14, 32, 21, 0.95)',
          backdropFilter: 'blur(16px)',
          padding: '14px 5vw',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          {/* Logo & Security Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Image
              src="/images/logo-gold.png"
              alt="Keyaar Spices"
              width={140}
              height={44}
              style={{ objectFit: 'contain', height: '36px', width: 'auto' }}
            />
            <div style={{ height: '24px', width: '1px', background: 'var(--line)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#22c55e',
                  boxShadow: '0 0 8px #22c55e',
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-cond)',
                  fontSize: '0.82rem',
                  letterSpacing: '0.06em',
                  color: 'var(--gold-light)',
                  textTransform: 'uppercase',
                }}
              >
                MongoDB Backend DB
              </span>
            </div>
          </div>

          {/* Admin Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link
              href="/"
              target="_blank"
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.82rem', padding: '6px 14px' }}
            >
              <ExternalLink size={14} /> View Storefront
            </Link>
            <button
              onClick={handleLogout}
              className="btn btn-sm"
              style={{
                fontSize: '0.82rem',
                padding: '6px 14px',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#fca5a5',
              }}
              title="Terminate Admin Session"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main style={{ maxWidth: '1360px', margin: '30px auto', padding: '0 5vw' }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--line)',
            paddingBottom: '16px',
            marginBottom: '32px',
            overflowX: 'auto',
          }}
        >
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'overview' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'overview' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'overview' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <TrendingUp size={16} /> Overview
          </button>

          <button
            onClick={() => setActiveTab('products')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'products' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'products' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'products' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Package size={16} /> Products & Sizes ({products.length})
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'orders' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'orders' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'orders' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <ShoppingBag size={16} /> Orders ({orders.length})
            {pendingOrders > 0 && (
              <span
                style={{
                  background: 'var(--gold)',
                  color: '#120e03',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {pendingOrders}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('content')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'content' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'content' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'content' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Globe size={16} /> Website Content CMS
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'shipping' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'shipping' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'shipping' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Truck size={16} /> Shipping & Couriers
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: activeTab === 'coupons' ? '1px solid var(--gold)' : '1px solid transparent',
              background: activeTab === 'coupons' ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
              color: activeTab === 'coupons' ? 'var(--gold-light)' : 'var(--mute)',
              fontFamily: 'var(--font-cond)',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Tag size={16} /> Coupons ({coupons.length})
          </button>
        </div>

        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <div>
            {/* KPI Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                marginBottom: '36px',
              }}
            >
              <div className="card-luxury" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--mute)', textTransform: 'uppercase' }}>
                  Total Realized Revenue
                </span>
                <div style={{ fontSize: '2.2rem', fontFamily: 'var(--font-serif)', color: 'var(--gold)', marginTop: '8px' }}>
                  ₹{totalRevenue.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#22c55e', marginTop: '6px' }}>
                  ✓ 100% Verified Transactions
                </div>
              </div>

              <div className="card-luxury" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--mute)', textTransform: 'uppercase' }}>
                  Total Consignments
                </span>
                <div style={{ fontSize: '2.2rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)', marginTop: '8px' }}>
                  {orders.length} Orders
                </div>
                <div style={{ fontSize: '0.8rem', color: pendingOrders > 0 ? 'var(--gold)' : 'var(--mute)', marginTop: '6px' }}>
                  {pendingOrders} awaiting fulfillment
                </div>
              </div>

              <div className="card-luxury" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--mute)', textTransform: 'uppercase' }}>
                  Catalog Reserve Spices
                </span>
                <div style={{ fontSize: '2.2rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)', marginTop: '8px' }}>
                  {products.length} Spices
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--mute)', marginTop: '6px' }}>
                  Across High Ranges & Malabar
                </div>
              </div>

              <div className="card-luxury" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--mute)', textTransform: 'uppercase' }}>
                  Active Promotional Codes
                </span>
                <div style={{ fontSize: '2.2rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', marginTop: '8px' }}>
                  {coupons.filter((c) => c.is_active).length} Active
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--mute)', marginTop: '6px' }}>
                  Real-time discount engine
                </div>
              </div>
            </div>

            {/* Quick Actions & Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
              <div className="card-luxury" style={{ padding: '28px' }}>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', marginBottom: '16px' }}>
                  Catalog Quick Operations
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button
                    onClick={openAddProductModal}
                    className="btn btn-primary"
                    style={{ justifyContent: 'flex-start' }}
                  >
                    <Plus size={16} /> Add New Reserve Spice
                  </button>
                  <button
                    onClick={() => setActiveTab('content')}
                    className="btn btn-outline"
                    style={{ justifyContent: 'flex-start' }}
                  >
                    <Globe size={16} /> Edit Storefront Headlines & Banner
                  </button>
                  <button
                    onClick={() => setIsAddCouponOpen(true)}
                    className="btn btn-outline"
                    style={{ justifyContent: 'flex-start' }}
                  >
                    <Tag size={16} /> Create Discount Coupon
                  </button>
                </div>
              </div>

              <div className="card-luxury" style={{ padding: '28px' }}>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', marginBottom: '16px' }}>
                  Recent Orders
                </h3>
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--ivory)' }}>
                        {order.customer_name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
                        {order.id} • {order.items.length} items
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'var(--gold-light)', fontWeight: 600, fontSize: '0.95rem' }}>
                        ₹{order.total}
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          background: order.order_status === 'Delivered' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(212, 175, 55, 0.2)',
                          color: order.order_status === 'Delivered' ? '#4ade80' : 'var(--gold)',
                        }}
                      >
                        {order.order_status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: PRODUCTS & SIZES ==================== */}
        {activeTab === 'products' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '400px' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--mute)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search spices, origin, grade..."
                    className="input-field"
                    style={{ paddingLeft: '38px', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <button onClick={openAddProductModal} className="btn btn-primary btn-sm">
                <Plus size={16} /> Add New Spice
              </button>
            </div>

            {/* Products Table */}
            <div className="card-luxury" style={{ overflowX: 'auto', borderRadius: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)', background: 'rgba(14, 32, 21, 0.5)', color: 'var(--mute)' }}>
                    <th style={{ padding: '16px 20px' }}>Product</th>
                    <th style={{ padding: '16px 20px' }}>Origin & Grade</th>
                    <th style={{ padding: '16px 20px' }}>Pack Sizes & Prices</th>
                    <th style={{ padding: '16px 20px' }}>Status</th>
                    <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              overflow: 'hidden',
                              position: 'relative',
                              border: '2px solid var(--line)',
                              flexShrink: 0,
                            }}
                          >
                            <Image
                              src={p.images?.[0] || (p as unknown as { imageUrl?: string }).imageUrl || '/images/spices/cardamom.jpg'}
                              alt={p.name}
                              fill
                              sizes="48px"
                              style={{ objectFit: 'cover' }}
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--ivory)' }}>{p.name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--mute)', fontStyle: 'italic' }}>
                              {p.scientific_name || p.category}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ color: 'var(--gold-light)', fontSize: '0.85rem' }}>{p.origin}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>{p.grade}</div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {p.sizes_prices.map((sp) => (
                            <span
                              key={sp.size}
                              style={{
                                background: 'rgba(212, 175, 55, 0.1)',
                                border: '1px solid rgba(212, 175, 55, 0.25)',
                                borderRadius: '12px',
                                padding: '3px 8px',
                                fontSize: '0.76rem',
                                color: 'var(--gold-light)',
                              }}
                            >
                              <strong>{sp.size}:</strong> ₹{sp.price} ({sp.stock} left)
                            </span>
                          ))}
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: p.stock_status === 'In Stock' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: p.stock_status === 'In Stock' ? '#4ade80' : '#f87171',
                          }}
                        >
                          {p.stock_status || 'In Stock'}
                        </span>
                      </td>

                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button
                            onClick={() => openEditProductModal(p)}
                            className="btn-icon"
                            style={{ width: '34px', height: '34px', color: 'var(--gold-light)' }}
                            title="Edit Product & Sizes"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="btn-icon"
                            style={{ width: '34px', height: '34px', color: '#fca5a5' }}
                            title="Delete Product"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: ORDERS ==================== */}
        {activeTab === 'orders' && (
          <div>
            <div className="card-luxury" style={{ overflowX: 'auto', borderRadius: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)', background: 'rgba(14, 32, 21, 0.5)', color: 'var(--mute)' }}>
                    <th style={{ padding: '16px 20px' }}>Order ID & Date</th>
                    <th style={{ padding: '16px 20px' }}>Customer</th>
                    <th style={{ padding: '16px 20px' }}>Items & Total</th>
                    <th style={{ padding: '16px 20px' }}>Fulfillment Status</th>
                    <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--gold)' }}>{o.id}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
                          {new Date(o.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ fontWeight: 500, color: 'var(--ivory)' }}>{o.customer_name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
                          {o.customer_phone || o.customer_email}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ivory-muted)' }}>
                          {o.shipping_address?.city}, {o.shipping_address?.state} ({o.shipping_address?.pincode})
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--gold-light)' }}>₹{o.total}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
                          {(o.items || []).map((it) => `${it.name} (${it.size}) ×${it.quantity}`).join(', ')}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: o.payment_status === 'paid' ? '#4ade80' : 'var(--gold-light)' }}>
                          {(o.payment_method || '').toUpperCase()} • {o.payment_status}
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px' }}>
                        <select
                          value={o.order_status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value as Order['order_status'])}
                          style={{
                            background: 'rgba(7, 19, 11, 0.8)',
                            color: o.order_status === 'Delivered' ? '#4ade80' : 'var(--gold)',
                            border: '1px solid var(--line-strong)',
                            borderRadius: '8px',
                            padding: '6px 10px',
                            fontSize: '0.82rem',
                            outline: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="Pending">Pending (Placed)</option>
                          <option value="Processing">Processing (Hand-Grading)</option>
                          <option value="Shipped">Shipped (In Transit)</option>
                          <option value="Delivered">Delivered (Completed)</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button
                            onClick={() => {
                              setSelectedOrder(o);
                              setTrackingDraft(o.tracking_number || '');
                              setCourierDraft(o.courier || o.shipping_method?.name || '');
                            }}
                            className="btn btn-outline btn-sm"
                            style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                          >
                            Details
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(o.id)}
                            className="btn-icon"
                            style={{ width: '32px', height: '32px', color: '#fca5a5' }}
                            title="Delete Order"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: WEBSITE CONTENT CMS ==================== */}
        {activeTab === 'content' && (
          <div className="card-luxury" style={{ padding: '36px', maxWidth: '860px', margin: '0 auto' }}>
            <div style={{ marginBottom: '28px', borderBottom: '1px solid var(--line)', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)' }}>
                Website Content Management System (CMS)
              </h2>
              <p style={{ color: 'var(--mute)', fontSize: '0.9rem', marginTop: '4px' }}>
                Edit all public headlines, announcement ribbon, free shipping thresholds, and estate contact details live.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Announcement Bar */}
              <div>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--gold-light)', marginBottom: '12px' }}>
                  1. Top Announcement Bar & Tax
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Ribbon Announcement Text
                    </label>
                    <input
                      type="text"
                      value={siteSettings.announcement_bar}
                      onChange={(e) => setSiteSettings({ ...siteSettings, announcement_bar: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div style={{ alignSelf: 'end', fontSize: '0.8rem', color: 'var(--mute)' }}>
                    Shipping charges & couriers are managed in the{' '}
                    <button type="button" onClick={() => setActiveTab('shipping')} style={{ background: 'none', border: 'none', color: 'var(--gold-light)', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                      Shipping & Couriers
                    </button>{' '}
                    tab.
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      GST / Tax rate (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step="0.1"
                      value={siteSettings.tax_rate}
                      onChange={(e) => setSiteSettings({ ...siteSettings, tax_rate: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Hero Section */}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--gold-light)', marginBottom: '12px' }}>
                  2. Hero Section Headlines
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Hero Badge Tagline
                    </label>
                    <input
                      type="text"
                      value={siteSettings.hero_badge}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero_badge: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Hero Main Headline
                    </label>
                    <input
                      type="text"
                      value={siteSettings.hero_title}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero_title: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Hero Subtitle / Brand Story
                    </label>
                    <textarea
                      rows={3}
                      value={siteSettings.hero_subtitle}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero_subtitle: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Hero Section Image (Max 2MB, Cloudinary)
                    </label>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {siteSettings.hero_image && (
                        <img
                          src={siteSettings.hero_image}
                          alt="Hero preview"
                          style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line)', flexShrink: 0 }}
                        />
                      )}
                      <input
                        type="text"
                        value={siteSettings.hero_image || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, hero_image: e.target.value })}
                        placeholder="https://res.cloudinary.com/..."
                        className="input-field"
                        style={{ flex: 1, minWidth: '220px' }}
                      />
                      <label className={`btn btn-outline btn-sm${busyClass}`} onClick={(e) => blockedByUpload(e)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Upload size={14} /> {isUploading ? `Uploading… ${uploadPercent}%` : 'Choose Image'}
                        <input
                          type="file"
                          disabled={isUploading}
                          accept="image/png,image/jpeg,image/webp"
                          style={{ display: 'none' }}
                          onChange={(e) => handleSiteImageUpload('hero_image', e)}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Sensory Dimension Title
                    </label>
                    <input
                      type="text"
                      value={siteSettings.sensory_title || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, sensory_title: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Sensory Dimension Subtitle
                    </label>
                    <input
                      type="text"
                      value={siteSettings.sensory_subtitle || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, sensory_subtitle: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  {(['sensory_image_1', 'sensory_image_2', 'sensory_image_3'] as const).map((field, idx) => (
                    <div key={field}>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                        Sensory Dimension Image {idx + 1}
                      </label>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {siteSettings[field] && (
                          <img
                            src={siteSettings[field]}
                            alt={`Sensory ${idx + 1} preview`}
                            style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line)', flexShrink: 0 }}
                          />
                        )}
                        <input
                          type="text"
                          value={siteSettings[field] || ''}
                          onChange={(e) => setSiteSettings({ ...siteSettings, [field]: e.target.value })}
                          placeholder="https://res.cloudinary.com/..."
                          className="input-field"
                          style={{ flex: 1, minWidth: '220px' }}
                        />
                        <label className={`btn btn-outline btn-sm${busyClass}`} onClick={(e) => blockedByUpload(e)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <Upload size={14} /> {isUploading ? `Uploading… ${uploadPercent}%` : 'Choose Image'}
                          <input
                            type="file"
                            disabled={isUploading}
                            accept="image/png,image/jpeg,image/webp"
                            style={{ display: 'none' }}
                            onChange={(e) => handleSiteImageUpload(field, e)}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Concierge & Contact */}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--gold-light)', marginBottom: '12px' }}>
                  3. Concierge, Address & License Details
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Company / Estate Name
                    </label>
                    <input
                      type="text"
                      value={siteSettings.company_name || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, company_name: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      FSSAI License No.
                    </label>
                    <input
                      type="text"
                      value={siteSettings.fssai_license || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, fssai_license: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Spices Board Reg No. (optional, leave empty if none)
                    </label>
                    <input
                      type="text"
                      value={siteSettings.spices_board_reg || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, spices_board_reg: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '22px' }}>
                    <input
                      id="cod-toggle"
                      type="checkbox"
                      checked={siteSettings.cod_enabled !== false}
                      onChange={(e) => setSiteSettings({ ...siteSettings, cod_enabled: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: 'var(--gold)' }}
                    />
                    <label htmlFor="cod-toggle" style={{ fontSize: '0.88rem', color: 'var(--ivory)', cursor: 'pointer' }}>
                      Enable Cash on Delivery (COD)
                    </label>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Customer Concierge Email
                    </label>
                    <input
                      type="email"
                      value={siteSettings.contact_email}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact_email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                      Concierge WhatsApp / Phone
                    </label>
                    <input
                      type="text"
                      value={siteSettings.contact_phone}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact_phone: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div style={{ marginTop: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Plantation Estate Physical Address
                  </label>
                  <input
                    type="text"
                    value={siteSettings.contact_address}
                    onChange={(e) => setSiteSettings({ ...siteSettings, contact_address: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Google Maps Location Link
                  </label>
                  <input
                    type="url"
                    value={siteSettings.contact_map_url || ''}
                    onChange={(e) => setSiteSettings({ ...siteSettings, contact_map_url: e.target.value })}
                    placeholder="https://maps.app.goo.gl/..."
                    className="input-field"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div style={{ paddingTop: '16px' }}>
                <button
                  type="button"
                  onClick={handleTestEmail}
                  className="btn btn-outline"
                  style={{ width: '100%', marginBottom: '12px' }}
                >
                  Send test email to the admin notification address
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary btn-lg${busyClass}`}
                  style={{ width: '100%' }}
                  aria-disabled={isUploading}
                  onClick={(e) => blockedByUpload(e)}
                >
                  <Save size={18} /> {isUploading ? `Image uploading… ${uploadPercent}%` : 'Publish Content Changes Live'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== TAB 5: COUPONS ==================== */}
        {activeTab === 'shipping' && (
          <div style={{ maxWidth: '1100px' }}>
            <ShippingSettingsEditor settings={siteSettings} onSave={handleSaveShipping} />
          </div>
        )}

        {activeTab === 'coupons' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
              <button onClick={() => setIsAddCouponOpen(true)} className="btn btn-primary btn-sm">
                <Plus size={16} /> Create Coupon Code
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
              }}
            >
              {coupons.map((c) => (
                <div key={c.id} className="card-luxury" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '1.25rem',
                        fontWeight: 700,
                        color: 'var(--gold)',
                        letterSpacing: '0.08em',
                        background: 'rgba(212, 175, 55, 0.1)',
                        padding: '4px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                      }}
                    >
                      {c.code}
                    </span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: c.is_active ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: c.is_active ? '#4ade80' : '#f87171',
                      }}
                    >
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--ivory)', marginBottom: '8px' }}>
                    {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `₹${c.discount_value} FLAT OFF`}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--mute)' }}>
                    Min Order Requirement: ₹{c.min_order_value} • Used {c.usage_count || 0}×
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                    <button onClick={() => handleToggleCoupon(c)} className="btn btn-outline btn-sm" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                      {c.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleDeleteCoupon(c)}
                      className="btn-icon"
                      style={{ width: '32px', height: '32px', color: '#fca5a5' }}
                      title="Delete coupon"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ==================== PRODUCT MODAL (ADD & EDIT WITH SIZE MANAGER) ==================== */}
      {isProductModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            overflowY: 'auto',
          }}
        >
          <div
            className="card-luxury"
            style={{
              maxWidth: '740px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '36px 32px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--line)',
                paddingBottom: '16px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)' }}>
                {editingProductId ? `Edit Spice: ${productForm.name}` : 'Add New Single-Origin Spice'}
              </h2>
              <button
                onClick={(e) => !blockedByUpload(e) && setIsProductModalOpen(false)}
                className={`btn-icon${busyClass}`}
                style={{ width: '36px', height: '36px' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Basic Info */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Spice Name *
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="Green Cardamom"
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Scientific Botanical Name
                  </label>
                  <input
                    type="text"
                    value={productForm.scientific_name}
                    onChange={(e) => setProductForm({ ...productForm, scientific_name: e.target.value })}
                    placeholder="Elettaria cardamomum"
                    className="input-field"
                  />
                </div>
              </div>

              {/* Terroir & Origin */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Origin Terroir
                  </label>
                  <input
                    type="text"
                    value={productForm.origin}
                    onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })}
                    placeholder="Idukki Mist Hills, Kerala"
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Grading Specification
                  </label>
                  <input
                    type="text"
                    value={productForm.grade}
                    onChange={(e) => setProductForm({ ...productForm, grade: e.target.value })}
                    placeholder="Grade A+ Super Bold (8mm+)"
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                    Harvest Season
                  </label>
                  <input
                    type="text"
                    value={productForm.harvest_year}
                    onChange={(e) => setProductForm({ ...productForm, harvest_year: e.target.value })}
                    placeholder="2026 Reserve"
                    className="input-field"
                  />
                </div>
              </div>

              {/* Tasting Notes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Aroma Tasting Notes (comma-separated)
                </label>
                <input
                  type="text"
                  value={productForm.aroma_notes_str}
                  onChange={(e) => setProductForm({ ...productForm, aroma_notes_str: e.target.value })}
                  placeholder="Citrus Zest, Eucalyptus, Sweet Flora, Camphorous"
                  className="input-field"
                />
              </div>

              {/* Descriptions */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Short Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={productForm.short_description}
                  onChange={(e) => setProductForm({ ...productForm, short_description: e.target.value })}
                  placeholder="Queen of the High Ranges"
                  className="input-field"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Full Botanical & Culinary Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Describe volatile oil saturation, cracking texture, and pairings..."
                  className="input-field"
                />
              </div>

              {/* DYNAMIC PACK SIZES, PRICES & STOCK MANAGER */}
              <div
                style={{
                  background: 'rgba(14, 32, 21, 0.6)',
                  border: '1px solid var(--line)',
                  borderRadius: '16px',
                  padding: '20px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '14px',
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--gold-light)', fontSize: '0.95rem' }}>
                      Pack Sizes, Calibrated Pricing & Inventory
                    </strong>
                    <div style={{ color: 'var(--mute)', fontSize: '0.78rem' }}>
                      Configure individual size tiers (e.g. 50g, 100g, 250g, 500g, 1kg) with custom price & stock.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addSizeOption}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.78rem', padding: '4px 12px' }}
                  >
                    <Plus size={14} /> Add Size Tier
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {productForm.sizes_prices.map((option, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.2fr 1.2fr 1.2fr 40px',
                        gap: '12px',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <input
                          type="text"
                          value={option.size}
                          onChange={(e) => updateSizeOption(idx, 'size', e.target.value)}
                          placeholder="Size (e.g. 100g)"
                          className="input-field"
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gold)', fontSize: '0.85rem' }}>₹</span>
                        <input
                          type="number"
                          value={option.price}
                          onChange={(e) => updateSizeOption(idx, 'price', Number(e.target.value))}
                          placeholder="Price"
                          className="input-field"
                          style={{ padding: '8px 12px 8px 24px', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          value={option.stock}
                          onChange={(e) => updateSizeOption(idx, 'stock', Number(e.target.value))}
                          placeholder="Stock"
                          className="input-field"
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSizeOption(idx)}
                        className="btn-icon"
                        style={{ width: '34px', height: '34px', color: '#fca5a5' }}
                        title="Remove Size"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Images: preview, upload & media library */}
              <ImagePicker
                value={productForm.images}
                onChange={(images) => setProductForm((prev) => ({ ...prev, images }))}
                upload={uploadProductImage}
                progress={isUploading ? uploadPercent : null}
                onBlocked={() => blockedByUpload()}
              />

              {/* Featured & Stock Status */}
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', paddingTop: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--gold)' }}
                  />
                  <span>Feature in Homepage Collection</span>
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--mute)' }}>Stock Status:</span>
                  <select
                    value={productForm.stock_status}
                    onChange={(e) => setProductForm({ ...productForm, stock_status: e.target.value })}
                    style={{
                      background: 'rgba(7, 19, 11, 0.8)',
                      color: 'var(--ivory)',
                      border: '1px solid var(--line)',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '0.85rem',
                    }}
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Limited Reserve">Limited Reserve</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  borderTop: '1px solid var(--line)',
                  paddingTop: '20px',
                  marginTop: '10px',
                }}
              >
                <button
                  type="button"
                  onClick={(e) => !blockedByUpload(e) && setIsProductModalOpen(false)}
                  className={`btn btn-outline${busyClass}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary${busyClass}`}
                  disabled={isSavingProduct}
                  aria-disabled={isUploading}
                  onClick={(e) => blockedByUpload(e)}
                >
                  <Check size={16} />{' '}
                  {isUploading
                    ? `Image uploading… ${uploadPercent}%`
                    : isSavingProduct
                      ? 'Saving...'
                      : editingProductId
                        ? 'Save Changes'
                        : 'Publish to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ORDER DETAILS MODAL ==================== */}
      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="card-luxury"
            style={{
              maxWidth: '600px',
              width: '100%',
              padding: '32px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--line)',
                paddingBottom: '16px',
                marginBottom: '20px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: 'var(--gold)' }}>
                  Order: {selectedOrder.id}
                </h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
                  Delivery: {selectedOrder.shipping_method?.name || '—'}
                  {selectedOrder.shipping_method?.eta ? ` (${selectedOrder.shipping_method.eta})` : ''} ·{' '}
                  {selectedOrder.shipping_fee > 0 ? `₹${selectedOrder.shipping_fee}` : 'FREE'}
                  {selectedOrder.tracking_number ? ` · AWB ${selectedOrder.tracking_number}` : ''}
                </span>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="btn-icon" style={{ width: '36px', height: '36px' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem' }}>
              <div>
                <div style={{ color: 'var(--gold-light)', fontWeight: 600 }}>Customer Details:</div>
                <div>{selectedOrder.customer_name}</div>
                <div>{selectedOrder.customer_email} • {selectedOrder.customer_phone}</div>
                <div style={{ color: 'var(--mute)', fontSize: '0.85rem' }}>
                  {selectedOrder.shipping_address?.street}, {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} - {selectedOrder.shipping_address?.pincode}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                <div style={{ color: 'var(--gold-light)', fontWeight: 600, marginBottom: '8px' }}>Purchased Items:</div>
                {(selectedOrder.items || []).map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                    <span>{item.name} ({item.size}) × {item.quantity}</span>
                    <span style={{ color: 'var(--ivory)' }}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                <span>Order Total ({selectedOrder.payment_status}):</span>
                <span style={{ color: 'var(--gold)', fontSize: '1.1rem' }}>₹{selectedOrder.total}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                <div style={{ color: 'var(--gold-light)', fontWeight: 600, marginBottom: '6px' }}>
                  Milestone Status:
                </div>
                <select
                  value={selectedOrder.order_status}
                  onChange={(e) => {
                    handleStatusChange(selectedOrder.id, e.target.value as Order['order_status']);
                    setSelectedOrder({ ...selectedOrder, order_status: e.target.value as Order['order_status'] });
                  }}
                  className="input-field"
                  style={{ fontSize: '0.9rem' }}
                >
                  <option value="Pending">Pending (Placed)</option>
                  <option value="Processing">Processing (Hand-Grading)</option>
                  <option value="Shipped">Shipped (In Transit)</option>
                  <option value="Delivered">Delivered (Completed)</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                <div style={{ color: 'var(--gold-light)', fontWeight: 600, marginBottom: '6px' }}>Courier & tracking / AWB:</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={courierDraft}
                    onChange={(e) => setCourierDraft(e.target.value)}
                    placeholder="Courier (e.g. Blue Dart)"
                    list="courier-names"
                    className="input-field"
                    style={{ fontSize: '0.9rem', maxWidth: '220px' }}
                  />
                  <datalist id="courier-names">
                    {(siteSettings.shipping_options || []).map((o) => (
                      <option key={o.id} value={o.name} />
                    ))}
                  </datalist>
                  <input
                    type="text"
                    value={trackingDraft}
                    onChange={(e) => setTrackingDraft(e.target.value)}
                    placeholder="e.g. AWB 1234567890"
                    className="input-field"
                    style={{ fontSize: '0.9rem' }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      handleOrderUpdate(selectedOrder.id, { tracking_number: trackingDraft, courier: courierDraft }, 'Courier & tracking saved')
                    }
                  >
                    Save
                  </button>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {selectedOrder.payment_method === 'cod' && selectedOrder.payment_status !== 'paid' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleOrderUpdate(selectedOrder.id, { payment_status: 'paid' }, 'Marked COD payment as collected')}
                  >
                    Mark COD as paid
                  </button>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleResendEmails(selectedOrder.id)}>
                  Resend confirmation emails
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CREATE COUPON MODAL ==================== */}
      {isAddCouponOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div className="card-luxury" style={{ maxWidth: '440px', width: '100%', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)' }}>
                Create Promotional Coupon
              </h3>
              <button onClick={() => setIsAddCouponOpen(false)} className="btn-icon" style={{ width: '36px', height: '36px' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Coupon Code
                </label>
                <input
                  type="text"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  placeholder="KEYAAR25"
                  required
                  className="input-field"
                  style={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Discount Type
                </label>
                <select
                  value={couponForm.discount_type}
                  onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as 'percentage' | 'fixed' })}
                  className="input-field"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Discount Value ({couponForm.discount_type === 'percentage' ? '%' : '₹'})
                </label>
                <input
                  type="number"
                  value={couponForm.discount_value}
                  onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px' }}>
                  Minimum Order Value (₹)
                </label>
                <input
                  type="number"
                  value={couponForm.min_order_value}
                  onChange={(e) => setCouponForm({ ...couponForm, min_order_value: Number(e.target.value) })}
                  required
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsAddCouponOpen(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Activate Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
