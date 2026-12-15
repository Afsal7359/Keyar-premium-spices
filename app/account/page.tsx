'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  User as UserIcon,
  MapPin,
  Clock,
  ShieldCheck,
  CreditCard,
  LogOut,
  ArrowRight,
  ExternalLink,
  Printer,
  Sparkles,
  Search,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getOrdersByCustomerEmail } from '@/lib/db';
import { Order } from '@/types';

export default function AccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, login, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Guest sign in form state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInName, setSignInName] = useState('');
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSubmittingSignIn, setIsSubmittingSignIn] = useState(false);

  // Profile edit state
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    street: '',
    apartment: '',
    city: '',
    state: 'Kerala',
    pincode: '',
    country: 'India',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Fetch orders when user changes
  useEffect(() => {
    if (user?.email) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        street: user.shipping_address?.street || '',
        apartment: user.shipping_address?.apartment || '',
        city: user.shipping_address?.city || '',
        state: user.shipping_address?.state || 'Kerala',
        pincode: user.shipping_address?.pincode || '',
        country: user.shipping_address?.country || 'India',
      });

      setLoadingOrders(true);
      getOrdersByCustomerEmail(user.email)
        .then((data) => setOrders(data))
        .catch((err) => console.warn('Error fetching orders:', err))
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);
    setIsSubmittingSignIn(true);

    const res = await login(signInEmail, signInName);
    setIsSubmittingSignIn(false);

    if (!res.success) {
      setSignInError(res.error || 'Failed to authenticate. Please check your email.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await updateProfile({
      name: profileData.name,
      phone: profileData.phone,
      shipping_address: {
        street: profileData.street,
        apartment: profileData.apartment,
        city: profileData.city,
        state: profileData.state,
        pincode: profileData.pincode,
        country: profileData.country,
      },
    });

    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  if (isLoading) {
    return (
      <div style={{ padding: '120px 5vw', textAlign: 'center', color: 'var(--mute)' }}>
        Retrieving your patron ledger...
      </div>
    );
  }

  // GUEST / NOT LOGGED IN VIEW
  if (!isAuthenticated || !user) {
    return (
      <div style={{ padding: '60px 5vw 120px' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div
            className="card-luxury"
            style={{
              padding: '40px 32px',
              borderRadius: '24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(212, 175, 55, 0.15)',
                border: '1px solid var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: 'var(--gold-light)',
              }}
            >
              <UserIcon size={30} />
            </div>

            <h1 style={{ fontSize: '2rem', marginBottom: '8px', color: 'var(--ivory)' }}>
               <em>Profile</em>
            </h1>
            <p style={{ color: 'var(--mute)', fontSize: '0.92rem', marginBottom: '28px', lineHeight: 1.6 }}>
              Enter the email address you used at checkout to immediately view your order history, invoices, and shipment tracking.
            </p>

            {signInError && (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(239, 83, 80, 0.15)',
                  border: '1px solid #ef5350',
                  borderRadius: '12px',
                  color: '#ffcdd2',
                  fontSize: '0.86rem',
                  marginBottom: '20px',
                  textAlign: 'left',
                }}
              >
                {signInError}
              </div>
            )}

            <form onSubmit={handleSignIn} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. senthil@example.com"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senthil Kumar"
                  value={signInName}
                  onChange={(e) => setSignInName(e.target.value)}
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingSignIn}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', marginTop: '8px', fontSize: '1rem' }}
              >
                {isSubmittingSignIn ? 'Accessing Account...' : 'Access My Orders & Profile'}
              </button>
            </form>

            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.84rem',
                color: 'var(--mute)',
              }}
            >
              <span>Have an Order ID?</span>
              <Link href="/track-order" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                Track by Order #
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED PATRON VIEW
  return (
    <div style={{ padding: '40px 5vw 120px' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        {/* Patron Header Banner */}
        <div
          className="card-luxury"
          style={{
            padding: '32px',
            borderRadius: '24px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                backgroundColor: 'rgba(212, 175, 55, 0.15)',
                border: '2px solid var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gold-light)',
                fontSize: '1.6rem',
                fontWeight: 600,
                fontFamily: 'var(--font-serif)',
              }}
            >
              {user.name ? user.name.charAt(0).toUpperCase() : 'K'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', color: 'var(--ivory)' }}>
                  {user.name || 'Valued Patron'}
                </h1>
                <span className="badge badge-gold" style={{ fontSize: '0.72rem' }}>
                  Estate Patron
                </span>
              </div>
              <p style={{ color: 'var(--mute)', fontSize: '0.92rem', marginTop: '4px' }}>
                {user.email} {user.phone && `• ${user.phone}`}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button
              onClick={logout}
              className="btn btn-outline"
              style={{
                fontSize: '0.84rem',
                padding: '8px 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            borderBottom: '1px solid var(--line)',
            marginBottom: '32px',
          }}
        >
          <button
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '12px 24px',
              fontSize: '1rem',
              fontWeight: 600,
              color: activeTab === 'orders' ? 'var(--gold-light)' : 'var(--mute)',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'orders' ? '2px solid var(--gold)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
            }}
          >
            <Package size={18} /> My Harvest Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '12px 24px',
              fontSize: '1rem',
              fontWeight: 600,
              color: activeTab === 'profile' ? 'var(--gold-light)' : 'var(--mute)',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'profile' ? '2px solid var(--gold)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
            }}
          >
            <UserIcon size={18} /> Shipping & Concierge Profile
          </button>
        </div>

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div>
            {loadingOrders ? (
              <div style={{ padding: '60px', textAlign: 'center', color: 'var(--mute)' }}>
                Loading your spice orders...
              </div>
            ) : orders.length === 0 ? (
              <div
                className="card-luxury"
                style={{
                  padding: '60px 32px',
                  textAlign: 'center',
                  borderRadius: '24px',
                }}
              >
                <Package size={48} color="var(--mute)" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: '1.4rem', color: 'var(--ivory)', marginBottom: '8px' }}>
                  No orders placed yet
                </h3>
                <p style={{ color: 'var(--mute)', marginBottom: '24px', maxWidth: '42ch', margin: '0 auto 24px' }}>
                  Explore our private estate collection of single-origin cardamom, tellicherry pepper, cloves, and mace.
                </p>
                <Link href="/shop" className="btn btn-primary">
                  Browse Harvest Collection
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="card-luxury"
                    style={{
                      padding: '28px',
                      borderRadius: '20px',
                    }}
                  >
                    {/* Order Header */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        paddingBottom: '18px',
                        borderBottom: '1px solid var(--line)',
                        gap: '16px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--gold-light)' }}>
                            #{ord.id}
                          </span>
                          <span
                            className={
                              ord.order_status === 'Delivered'
                                ? 'badge badge-moss'
                                : ord.order_status === 'Shipped'
                                ? 'badge badge-gold'
                                : 'badge badge-moss'
                            }
                            style={{ fontSize: '0.72rem' }}
                          >
                            {ord.order_status}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginTop: '4px' }}>
                          Placed on {new Date(ord.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--ivory)' }}>
                          ₹{ord.total}
                        </div>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: ord.payment_status === 'paid' ? '#a5d6a7' : 'var(--gold-light)',
                            display: 'block',
                            marginTop: '2px',
                          }}
                        >
                          {ord.payment_method === 'razorpay' ? 'Paid via Razorpay' : 'Cash on Delivery'}
                        </span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {ord.items.map((item, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.92rem',
                          }}
                        >
                          <div>
                            <strong style={{ color: 'var(--ivory)' }}>{item.name}</strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--mute)', display: 'block' }}>
                              Size: {item.size} • Qty: {item.quantity}
                            </span>
                          </div>
                          <span style={{ color: 'var(--gold-light)', fontWeight: 600 }}>
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Footer & Actions */}
                    <div
                      style={{
                        paddingTop: '16px',
                        borderTop: '1px solid var(--line)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        fontSize: '0.84rem',
                      }}
                    >
                      <div style={{ color: 'var(--mute)' }}>
                        {ord.razorpay_payment_id && (
                          <span>
                            Payment ID: <code style={{ color: 'var(--gold-light)' }}>{ord.razorpay_payment_id}</code>
                          </span>
                        )}
                        {ord.tracking_number && (
                          <span style={{ marginLeft: ord.razorpay_payment_id ? '12px' : 0 }}>
                            Tracking: <b style={{ color: 'var(--ivory)' }}>{ord.tracking_number}</b>
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <Link
                          href={`/order-success/${ord.id}`}
                          className="btn btn-outline"
                          style={{ fontSize: '0.82rem', padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Printer size={14} /> View Invoice
                        </Link>
                        <Link
                          href={`/track-order?trackingId=${ord.tracking_number || ord.id}`}
                          className="btn btn-primary"
                          style={{ fontSize: '0.82rem', padding: '6px 14px' }}
                        >
                          Track Shipment
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROFILE */}
        {activeTab === 'profile' && (
          <div
            className="card-luxury"
            style={{
              padding: '36px',
              borderRadius: '24px',
            }}
          >
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', color: 'var(--ivory)' }}>
              Concierge Delivery Details
            </h3>
            <p style={{ color: 'var(--mute)', fontSize: '0.88rem', marginBottom: '28px' }}>
              These shipping details will automatically prefill during your next single-origin harvest checkout.
            </p>

            {profileSaved && (
              <div
                style={{
                  padding: '12px 18px',
                  backgroundColor: 'rgba(102, 187, 106, 0.15)',
                  border: '1px solid #66bb6a',
                  borderRadius: '12px',
                  color: '#c8e6c9',
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <CheckCircle size={18} />
                <span>Patron profile updated successfully.</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                    Email Address (Account ID)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="input-field"
                    style={{ opacity: 0.6 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                    Phone Number (For Courier SMS)
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
                <h4 style={{ fontSize: '1.05rem', color: 'var(--ivory)', marginBottom: '16px' }}>
                  Default Shipping Address
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                      Street Address & Building
                    </label>
                    <input
                      type="text"
                      placeholder="House / Flat No., Road, Landmark"
                      value={profileData.street}
                      onChange={(e) => setProfileData({ ...profileData, street: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                      Apartment / Suite
                    </label>
                    <input
                      type="text"
                      placeholder="Optional"
                      value={profileData.apartment}
                      onChange={(e) => setProfileData({ ...profileData, apartment: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={profileData.city}
                      onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                      State
                    </label>
                    <input
                      type="text"
                      value={profileData.state}
                      onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--mute)', display: 'block', marginBottom: '6px' }}>
                      PIN Code
                    </label>
                    <input
                      type="text"
                      value={profileData.pincode}
                      onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div>
                <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
                  Save Profile Preferences
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
