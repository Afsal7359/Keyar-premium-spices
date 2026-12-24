import React from 'react';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/db';
import { ArrowLeft, Scale } from 'lucide-react';

export const metadata = {
  title: 'Terms & Conditions | Keyaar Premium Spices',
  description: 'Terms and Conditions governing the sale of single-origin whole spices by Keyaar Premium Spices.',
};

export default async function TermsAndConditionsPage() {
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
            <Scale size={14} /> Legal Agreement
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', fontFamily: 'var(--font-serif)', marginBottom: '12px' }}>
            Terms & <em>Conditions</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '0.92rem' }}>
            Last Updated & Effective: <strong>{lastUpdated}</strong>
          </p>
        </div>

        {/* Content Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', lineHeight: 1.8, fontSize: '1rem', color: 'var(--ivory-muted)' }}>
          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              1. General Merchant Information
            </h2>
            <p>
              These Terms & Conditions (&ldquo;Terms&rdquo;) govern your access to and purchase of agricultural spice products from <strong>Keyaar Premium Spices</strong>, operating from {s.contact_address}{s.fssai_license ? ` (FSSAI Lic. No: ${s.fssai_license})` : ''}. By placing an order via our online storefront, you acknowledge having read, understood, and agreed to be legally bound by these Terms.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              2. Products, Grading & Agricultural Nature
            </h2>
            <p>
              Keyaar Premium Spices specializes exclusively in whole, single-origin botanical spices (including Green Cardamom, Tellicherry Black Pepper, Zanzibar Whole Cloves, and Nutmeg Flower Mace) sourced from heritage estates in the High Ranges and Malabar coast of Kerala.
            </p>
            <p style={{ marginTop: '10px' }}>
              Because our products are unadulterated agricultural produce graded by hand and stone-calibrated sieves, slight seasonal variations in size, pod tint, curvature, and essential oil aroma are natural and indicative of authentic, unbleached harvest batches.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              3. Pricing, Taxes & Currency
            </h2>
            <p>
              All prices displayed on the website are denominated in <strong>Indian Rupees (INR / ₹)</strong>. Prices include all applicable Goods and Services Tax (GST at 5% on whole spices) unless explicitly stated otherwise. We reserve the right to revise catalog pricing to reflect estate auction cycles and harvest yields without prior notice.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              4. Payment Processing (Razorpay Aggregator)
            </h2>
            <p>
              We provide secure online payment processing via <strong>Razorpay</strong>, supporting all major payment methods including:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>Unified Payments Interface (UPI: Google Pay, PhonePe, Paytm, BHIM, Cred)</li>
              <li>Credit and Debit Cards (Visa, Mastercard, RuPay, American Express)</li>
              <li>Net Banking across 50+ Indian commercial banks</li>
              <li>Cash on Delivery (COD) for eligible domestic postal codes</li>
            </ul>
            <p style={{ marginTop: '10px' }}>
              Your order is considered confirmed once authorization is received from the payment gateway. If funds are debited from your account without a confirmation receipt, Razorpay automatically initiates an auto-reversal to your source account within 48 to 72 bank working hours.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              5. Order Acceptance & Fraud Prevention
            </h2>
            <p>
              Receipt of an electronic order confirmation does not constitute our final acceptance of an order. We reserve the unilateral right to refuse or cancel any order if:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>The destination PIN code is non-serviceable by our courier partners.</li>
              <li>A pricing error or typographical discrepancy occurred on the catalog.</li>
              <li>Security or fraud detection filters flag high-risk transactions.</li>
            </ul>
            <p style={{ marginTop: '8px' }}>
              In the event of such cancellation, any amounts already deducted will be refunded in full immediately.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              6. Intellectual Property
            </h2>
            <p>
              The trademark &ldquo;Keyaar Premium Spices&rdquo;, along with all botanical photographs, copywriting, layout designs, logos, and terroir descriptors on this website, are the intellectual property of Keyaar Premium Spices and protected under the Indian Copyright Act, 1957.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              7. Governing Law & Dispute Resolution
            </h2>
            <p>
              These Terms and any dispute or claim arising out of or in connection with the purchase of goods shall be governed by and construed in accordance with the <strong>laws of India</strong>. The courts located in <strong>Idukki District / High Court of Kerala, Ernakulam</strong> shall have exclusive jurisdiction over all disputes.
            </p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              8. Contact & Legal Inquiries
            </h2>
            <p>
              For legal inquiries or questions regarding these Terms, contact our legal counsel at:
            </p>
            <div style={{ marginTop: '10px', color: 'var(--gold)' }}>
              <strong>Keyaar Premium Spices Legal Cell</strong> • <a href={`mailto:${s.contact_email}`} style={{ color: 'var(--gold-light)', textDecoration: 'underline' }}>{s.contact_email}</a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
