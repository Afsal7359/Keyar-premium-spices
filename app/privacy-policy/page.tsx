import React from 'react';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/db';
import { Shield, Lock, ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | Keyaar Premium Spices',
  description: 'Privacy Policy and data protection practices for Keyaar Premium Spices in compliance with Indian Information Technology regulations.',
};

export default async function PrivacyPolicyPage() {
  // Contact details come from Admin → Website Content (same as the footer).
  const s = await getSiteSettings();
  const lastUpdated = 'October 28, 2026';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ivory)', padding: '120px 5vw 80px' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        {/* Back Link */}
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--gold)',
            fontSize: '0.88rem',
            marginBottom: '32px',
          }}
        >
          <ArrowLeft size={16} /> Return to Storefront
        </Link>

        {/* Header */}
        <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '28px', marginBottom: '36px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              color: 'var(--gold-light)',
              fontSize: '0.8rem',
              fontFamily: 'var(--font-cond)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '16px',
            }}
          >
            <Shield size={14} /> Legal & Compliance
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', fontFamily: 'var(--font-serif)', marginBottom: '12px' }}>
            Privacy <em>Policy</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '0.92rem' }}>
            Effective Date & Last Updated: <strong>{lastUpdated}</strong>
          </p>
        </div>

        {/* Content Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', lineHeight: 1.8, fontSize: '1rem', color: 'var(--ivory-muted)' }}>
          <section>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '12px', fontFamily: 'var(--font-serif)' }}>
              1. Introduction & Overview
            </h2>
            <p>
              Welcome to <strong>Keyaar Premium Spices</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;). We are committed to protecting your privacy and ensuring your personal information is handled in a safe, transparent, and responsible manner. This Privacy Policy outlines how we collect, use, process, and safeguard your data when you visit our website (<Link href="/" style={{ color: 'var(--gold)' }}>keyaarpremiumspices.com</Link>) or purchase our single-origin whole spices.
            </p>
            <p style={{ marginTop: '10px' }}>
              By accessing or using our services, you consent to the practices described in this Privacy Policy in accordance with the Information Technology Act, 2000 (India) and the Digital Personal Data Protection Act.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '12px', fontFamily: 'var(--font-serif)' }}>
              2. Information We Collect
            </h2>
            <p>We collect only the minimum necessary information required to fulfill orders and provide an exquisite artisanal spice experience:</p>
            <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><strong>Contact & Identity Details:</strong> Full name, telephone number, mobile WhatsApp contact, and email address.</li>
              <li><strong>Shipping & Delivery Information:</strong> Complete delivery address including house/apartment number, street name, city, state, postal PIN code, and delivery instructions.</li>
              <li><strong>Order & Transaction Records:</strong> Consignment contents, pack size calibrations (50g to 1kg), order value, invoice numbers, and payment verification timestamps.</li>
              <li><strong>Technical Browsing Data:</strong> IP address, device type, operating system, browser type, and anonymous cookies to maintain shopping cart items.</li>
            </ul>
          </section>

          <section style={{ background: 'rgba(14, 32, 21, 0.6)', border: '1px solid var(--line)', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--gold)', marginBottom: '10px' }}>
              <Lock size={20} />
              <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-serif)', margin: 0, color: 'var(--gold-light)' }}>
                3. Payment Gateway Security (Razorpay)
              </h3>
            </div>
            <p style={{ fontSize: '0.95rem' }}>
              <strong>We do NOT store, process, or have access to your sensitive financial payment credentials</strong> such as credit/debit card numbers, CVV codes, net banking passwords, or UPI MPINs. All online payments are handled directly by our certified, PCI-DSS Level 1 compliant payment aggregator, <strong>Razorpay Software Private Limited</strong>.
            </p>
            <p style={{ fontSize: '0.95rem', marginTop: '10px' }}>
              Your transactions are encrypted end-to-end via 256-bit Secure Socket Layer (SSL/TLS) encryption, ensuring bank-grade protection against unauthorized interception.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '12px', fontFamily: 'var(--font-serif)' }}>
              4. How We Use Your Information
            </h2>
            <p>Your data is processed strictly for the following operational purposes:</p>
            <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>Processing, hand-grading, packing, and dispatching your spice orders.</li>
              <li>Communicating milestone consignment notifications and real-time courier tracking updates via SMS, email, or WhatsApp.</li>
              <li>Responding to customer care inquiries and concierge spice selection requests.</li>
              <li>Detecting, preventing, and mitigating fraudulent transactions, unauthorized access, and malicious activities.</li>
              <li>Complying with statutory accounting, GST invoicing, and tax obligations under Indian law.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '12px', fontFamily: 'var(--font-serif)' }}>
              5. Third-Party Sharing
            </h2>
            <p>
              We <strong>never sell, lease, or monetize your personal information</strong>. We only share details with trusted logistics and infrastructure partners essential for delivering your order:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><strong>Logistics Partners:</strong> Blue Dart, Delhivery, DTDC, and India Post for physical delivery to your doorstep.</li>
              <li><strong>Payment Aggregator:</strong> Razorpay for secure online payment authorization.</li>
              <li><strong>Legal Authorities:</strong> Only when strictly mandated by court order or applicable Indian law enforcement.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '12px', fontFamily: 'var(--font-serif)' }}>
              6. Data Retention & User Rights
            </h2>
            <p>
              We retain transaction and customer records only as long as necessary to complete commercial fulfillment and satisfy statutory audit regulations. You have the right to request access to your personal information, request corrections to erroneous details, or request account data erasure by contacting our Grievance Officer.
            </p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: '28px', marginTop: '12px' }}>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-light)', marginBottom: '14px', fontFamily: 'var(--font-serif)' }}>
              7. Grievance Redressal & Contact Officer
            </h2>
            <p style={{ marginBottom: '16px' }}>
              In accordance with the Information Technology Act, 2000 and rules made thereunder, the contact details of the Grievance Officer for Keyaar Premium Spices are provided below:
            </p>
            <div className="card-luxury" style={{ padding: '20px 24px', fontSize: '0.92rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--gold)', marginBottom: '6px' }}>
                Keyaar Premium Spices — Customer Grievance Cell
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0' }}>
                <MapPin size={16} color="var(--gold)" />
                <span>{s.company_name}, {s.contact_address}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0' }}>
                <Mail size={16} color="var(--gold)" />
                <span>{s.contact_email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0' }}>
                <Phone size={16} color="var(--gold)" />
                <span>{s.contact_phone} (Mon–Sat, 9:00 AM – 6:00 PM IST)</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
