import React from 'react';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/db';
import { RotateCcw, ArrowLeft, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Refund & Cancellation Policy | Keyaar Premium Spices',
  description: 'Cancellation, return, and refund policies for orders placed with Keyaar Premium Spices in compliance with Razorpay guidelines.',
};

export default async function RefundPolicyPage() {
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
            <RotateCcw size={14} /> Merchant Returns & Refunds
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', fontFamily: 'var(--font-serif)', marginBottom: '12px' }}>
            Refund & <em>Cancellation Policy</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '0.92rem' }}>
            Applicable for all online orders via Razorpay and COD • Last Updated: <strong>{lastUpdated}</strong>
          </p>
        </div>

        {/* Content Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', lineHeight: 1.8, fontSize: '1rem', color: 'var(--ivory-muted)' }}>
          {/* Quick Summary Highlights for Razorpay Compliance */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '8px',
            }}
          >
            <div className="card-luxury" style={{ padding: '20px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <Clock size={20} color="var(--gold)" style={{ marginBottom: '8px' }} />
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Cancellation Window</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                Allowed within <strong>12 hours</strong> of order placement or prior to dispatch from plantation.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '20px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <ShieldCheck size={20} color="var(--gold)" style={{ marginBottom: '8px' }} />
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Return Window</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                Report damaged/tampered seals within <strong>7 calendar days</strong> of package delivery.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '20px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <CheckCircle2 size={20} color="var(--gold)" style={{ marginBottom: '8px' }} />
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Refund Timeline</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                Credited to original source account within <strong>5 to 7 business days</strong>.
              </p>
            </div>
          </div>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              1. Order Cancellation Policy
            </h2>
            <p>
              We hand-grade and nitrogen-seal our whole spices in small batches to preserve volatile essential oils. You may cancel your order free of charge under the following conditions:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li><strong>Before Dispatch:</strong> You may cancel by emailing <a href={`mailto:${s.contact_email}`} style={{ color: 'var(--gold)' }}>{s.contact_email}</a> or calling <strong>{s.contact_phone}</strong> within 12 hours of order placement. A 100% full refund will be initiated immediately.</li>
              <li><strong>After Dispatch:</strong> Once an order is assigned a courier tracking AWB and dispatched from our Idukki estate, cancellations cannot be processed directly, as the parcel is in transit. You may refuse delivery upon arrival, and a refund will be processed minus outward logistics charges once received back at our facility.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              2. Return & Replacement Eligibility
            </h2>
            <p>
              Due to food safety, hygiene regulations (FSSAI), and the perishable nature of single-origin whole spices, we cannot accept returns of packages that have been opened or consumed. However, we offer an <strong>Unconditional 100% Replacement or Full Refund</strong> in any of the following circumstances:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                <strong>Damaged or Tampered in Transit:</strong> If the outer cardboard parcel or the inner nitrogen-purged foil pouch arrives torn, punctured, or wet.
              </li>
              <li>
                <strong>Seal Integrity Compromised:</strong> If the tamper-evident tear notch or zipper seal was broken prior to your receipt.
              </li>
              <li>
                <strong>Incorrect Item or Pack Size:</strong> If you received a spice variety or pack size different from your invoice confirmation.
              </li>
              <li>
                <strong>Quality Discrepancy:</strong> If the batch exhibits signs of spoilage, moisture contamination, or foreign matter.
              </li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              3. How to Request a Return or Replacement
            </h2>
            <p>
              To initiate a claim within <strong>7 days of delivery</strong>:
            </p>
            <ol style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>Email us at <a href={`mailto:${s.contact_email}`} style={{ color: 'var(--gold)' }}>{s.contact_email}</a> or message our WhatsApp concierge at <strong>{s.contact_phone}</strong>.</li>
              <li>Include your <strong>Order ID</strong> (e.g. <code>KYR-2026-1042</code>) and a clear photograph/video of the damaged parcel, seal, or label.</li>
              <li>Our quality team will review and approve your claim within <strong>24 business hours</strong>.</li>
              <li>Once verified, we will dispatch a complimentary express replacement or initiate a full refund according to your preference.</li>
            </ol>
          </section>

          <section style={{ background: 'rgba(14, 32, 21, 0.6)', border: '1px solid var(--line)', borderRadius: '16px', padding: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              4. Refund Processing Timeframe & Mechanism
            </h2>
            <p>
              All refunds approved under this policy are processed through our payment gateway (Razorpay) as follows:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem' }}>
              <li>
                <strong>Prepaid Orders (Cards, Net Banking, UPI):</strong> The refund is credited directly to the <strong>original payment source</strong> used during checkout. Once initiated, bank networks typically take <strong>5 to 7 business days</strong> to reflect in your bank account/card statement.
              </li>
              <li>
                <strong>Cash on Delivery (COD) Orders:</strong> Our concierge will reach out to obtain your preferred bank account details (Account Number, IFSC, Account Holder Name) or UPI VPA address. Funds will be remitted via IMPS/NEFT within <strong>48 to 72 business hours</strong> of receiving the return.
              </li>
              <li>
                <strong>Store Credit / Gift Voucher:</strong> If preferred by the patron, instant store credit can be provided with a 10% bonus credit valid for 12 months.
              </li>
            </ul>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              5. Customer Support & Assistance
            </h2>
            <p>
              If your refund is delayed beyond 7 business days, please check with your issuing bank using the Razorpay Refund Reference Number provided in your confirmation email, or reach out to our concierge desk:
            </p>
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div><strong>Email:</strong> <a href={`mailto:${s.contact_email}`} style={{ color: 'var(--gold-light)' }}>{s.contact_email}</a></div>
              <div><strong>Helpline:</strong> {s.contact_phone} (Monday to Saturday, 9:00 AM – 6:00 PM IST)</div>
              <div><strong>Address:</strong> {s.company_name}, {s.contact_address}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
