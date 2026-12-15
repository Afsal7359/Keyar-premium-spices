'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Truck, Award, Sparkles, Lock, MapPin, Mail, Phone, RotateCcw } from 'lucide-react';
import { getSiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/db';
import { SiteSettings } from '@/types';

export default function Footer() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    getSiteSettings().then((s) => setSettings(s)).catch(() => {});
  }, []);
  return (
    <footer
      style={{
        borderTop: '1px solid var(--line)',
        backgroundColor: '#050f08',
        padding: '80px 5vw 40px',
        color: 'var(--mute)',
        fontSize: '0.92rem',
      }}
    >
      <div
        className="container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '40px',
          marginBottom: '60px',
        }}
      >
        {/* Brand column */}
        <div style={{ maxWidth: '340px' }}>
          <div
            style={{
              marginBottom: '20px',
            }}
          >
            <Image
              src="/images/logo-gold.png"
              alt="Keyaar Premium Spices"
              width={160}
              height={52}
              style={{
                objectFit: 'contain',
                height: '42px',
                width: 'auto',
                filter: 'drop-shadow(0 2px 8px rgba(212, 175, 55, 0.3))',
              }}
            />
          </div>
          <p style={{ lineHeight: 1.7, marginBottom: '16px' }}>
            Single-origin whole spices harvested exclusively at peak oil maturity.
            Graded by hand, batch-tested, and hermetically sealed to preserve the intense
            botanical aroma of the Malabar and High Range estates.
          </p>

          {/* Registered Merchant Entity Details for Payment Gateway & KYC */}
          <div
            style={{
              fontSize: '0.82rem',
              color: 'var(--ivory-muted)',
              borderLeft: '2px solid var(--gold)',
              paddingLeft: '12px',
              marginBottom: '20px',
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: 'var(--gold)', display: 'block' }}>
              {settings.company_name || 'Keyaar Plantations & Spices LLP'}
            </strong>
            <span style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginTop: '4px' }}>
              <MapPin size={13} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
              <span>{settings.contact_address}</span>
            </span>
            <span style={{ display: 'block', marginTop: '4px', fontSize: '0.78rem', opacity: 0.85 }}>
              FSSAI Lic: {settings.fssai_license || '11323999000124'} | Spices Board Reg: {settings.spices_board_reg || 'CS/K1290/2024'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-gold">
              <Award size={12} /> 100% Single Origin
            </span>
            <span className="badge badge-moss">
              <Sparkles size={12} /> Grade A+ Bold
            </span>
          </div>
        </div>

        {/* Collection */}
        <div>
          <h4
            style={{
              color: 'var(--ivory)',
              fontSize: '1.05rem',
              marginBottom: '18px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
            }}
          >
            Spice Vault
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <Link href="/products/green-cardamom" style={{ transition: 'color 0.2s' }}>
                Green Cardamom (8mm+ Bold)
              </Link>
            </li>
            <li>
              <Link href="/products/tellicherry-black-pepper" style={{ transition: 'color 0.2s' }}>
                Tellicherry Black Pepper (TGSEB)
              </Link>
            </li>
            <li>
              <Link href="/products/zanzibar-whole-cloves" style={{ transition: 'color 0.2s' }}>
                Zanzibar Whole Cloves
              </Link>
            </li>
            <li>
              <Link href="/products/nutmeg-flower-mace" style={{ transition: 'color 0.2s' }}>
                Nutmeg Flower (Golden Mace)
              </Link>
            </li>
            <li>
              <Link href="/shop" style={{ color: 'var(--gold-light)' }}>
                View All Spices →
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h4
            style={{
              color: 'var(--ivory)',
              fontSize: '1.05rem',
              marginBottom: '18px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
            }}
          >
            Customer Care
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <Link href="/about" style={{ transition: 'color 0.2s' }}>
                About Our Estate & Heritage
              </Link>
            </li>
            <li>
              <Link href="/contact" style={{ transition: 'color 0.2s' }}>
                Contact & Support Desk
              </Link>
            </li>
            <li>
              <Link href="/track-order" style={{ transition: 'color 0.2s' }}>
                Track Order Consignment
              </Link>
            </li>
            <li>
              <Link href="/checkout" style={{ transition: 'color 0.2s' }}>
                Express Checkout
              </Link>
            </li>
            <li style={{ marginTop: '6px' }}>
              <a
                href="mailto:concierge@keyaarspices.com"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ivory-muted)' }}
              >
                <Mail size={14} color="var(--gold)" /> concierge@keyaarspices.com
              </a>
            </li>
            <li>
              <a
                href="tel:+919847012345"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ivory-muted)' }}
              >
                <Phone size={14} color="var(--gold)" /> +91 98470 12345
              </a>
            </li>
          </ul>
        </div>

        {/* Legal & Compliance (Razorpay Merchant Mandatory) */}
        <div>
          <h4
            style={{
              color: 'var(--ivory)',
              fontSize: '1.05rem',
              marginBottom: '18px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
            }}
          >
            Legal & Policies
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <Link href="/privacy-policy" style={{ transition: 'color 0.2s' }}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" style={{ transition: 'color 0.2s' }}>
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" style={{ transition: 'color 0.2s' }}>
                Refund & Cancellation Policy
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" style={{ transition: 'color 0.2s' }}>
                Shipping & Delivery Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Trust & Guarantee */}
        <div>
          <h4
            style={{
              color: 'var(--ivory)',
              fontSize: '1.05rem',
              marginBottom: '18px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
            }}
          >
            Buyer Protection
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <Truck size={17} color="var(--gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.86rem' }}>Free insured priority air shipping across India on orders above ₹999.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <Lock size={17} color="var(--gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.86rem' }}>PCI-DSS Level 1 Razorpay checkout. Supports UPI, Cards, Netbanking.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <RotateCcw size={17} color="var(--gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.86rem' }}>Hassle-free 5-7 business day refund for transit damage or unsealed jars.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <ShieldCheck size={17} color="var(--gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '0.86rem' }}>Nitrogen-flushed botanical aroma preservation guarantee.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className="container"
        style={{
          borderTop: '1px solid var(--line)',
          paddingTop: '26px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          fontSize: '0.85rem',
        }}
      >
        <span>© 2026 Keyaar Plantations & Spices LLP. All Rights Reserved.</span>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/privacy-policy" style={{ color: 'var(--mute)' }}>
            Privacy
          </Link>
          <span style={{ color: 'var(--line)' }}>•</span>
          <Link href="/terms-and-conditions" style={{ color: 'var(--mute)' }}>
            Terms
          </Link>
          <span style={{ color: 'var(--line)' }}>•</span>
          <Link href="/refund-policy" style={{ color: 'var(--mute)' }}>
            Refunds
          </Link>
          <span style={{ color: 'var(--line)' }}>•</span>
          <Link href="/shipping-policy" style={{ color: 'var(--mute)' }}>
            Shipping
          </Link>
          <span style={{ color: 'var(--gold)' }}>•</span>
          <span style={{ color: 'var(--gold-light)' }}>Protected by Razorpay Secured</span>
        </div>
      </div>
    </footer>
  );
}
