import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Truck, Award, Sparkles, Lock, MapPin, Mail, Phone, RotateCcw } from 'lucide-react';
import { SiteSettings, Product } from '@/types';
import { shippingHeadline } from '@/lib/shipping';

// Rendered on the server with the catalog the root layout already loaded.
export default function Footer({ settings, products }: { settings: SiteSettings; products: Product[] }) {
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
              {settings.company_name}
            </strong>
            <span style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginTop: '4px' }}>
              <MapPin size={13} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
              <span>{settings.contact_address}</span>
            </span>
            {settings.contact_map_url && (
              <a
                href={settings.contact_map_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-block', marginTop: '4px', fontSize: '0.8rem', color: 'var(--gold-light)', textDecoration: 'underline' }}
              >
                View on Google Maps
              </a>
            )}
            {(settings.fssai_license || settings.spices_board_reg) && (
              <span style={{ display: 'block', marginTop: '4px', fontSize: '0.78rem', opacity: 0.85 }}>
                {[
                  settings.fssai_license && `FSSAI Lic. No: ${settings.fssai_license}`,
                  settings.spices_board_reg && `Spices Board Reg: ${settings.spices_board_reg}`,
                ]
                  .filter(Boolean)
                  .join(' | ')}
              </span>
            )}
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
            {products.slice(0, 5).map((p) => (
              <li key={p.id}>
                <Link href={`/products/${p.slug}`} style={{ transition: 'color 0.2s' }}>
                  {p.name}
                </Link>
              </li>
            ))}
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
                href={`mailto:${settings.contact_email}`}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ivory-muted)' }}
              >
                <Mail size={14} color="var(--gold)" /> {settings.contact_email}
              </a>
            </li>
            <li>
              <a
                href={`tel:${settings.contact_phone.replace(/[^+\d]/g, '')}`}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ivory-muted)' }}
              >
                <Phone size={14} color="var(--gold)" /> {settings.contact_phone}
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
              <span style={{ fontSize: '0.86rem' }}>Insured delivery across India · {shippingHeadline(settings)}.</span>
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
        <span>© {new Date().getFullYear()} {settings.company_name || 'Keyaar Premium Spices'}. All Rights Reserved.</span>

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
