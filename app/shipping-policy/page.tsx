import React from 'react';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/db';
import { Truck, ArrowLeft, Clock, PackageCheck } from 'lucide-react';

export const metadata = {
  title: 'Shipping & Delivery Policy | Keyaar Premium Spices',
  description: 'Shipping timelines, courier partners, domestic delivery charges, and packaging standards for Keyaar Premium Spices.',
};

export default async function ShippingPolicyPage() {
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
            <Truck size={14} /> Logistics & Fulfillment
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', fontFamily: 'var(--font-serif)', marginBottom: '12px' }}>
            Shipping & <em>Delivery Policy</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '0.92rem' }}>
            Pan-India Delivery Timelines & Packaging Standards • Last Updated: <strong>{lastUpdated}</strong>
          </p>
        </div>

        {/* Content Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', lineHeight: 1.8, fontSize: '1rem', color: 'var(--ivory-muted)' }}>
          {/* Timeline Cards */}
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
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Dispatch Turnaround</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                Hand-graded, nitrogen-sealed, and dispatched within <strong>24 to 48 business hours</strong>.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '20px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <Truck size={20} color="var(--gold)" style={{ marginBottom: '8px' }} />
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Delivery Turnaround</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                <strong>3 to 5 business days</strong> for Metros; <strong>5 to 7 days</strong> for Rest of India.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '20px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <PackageCheck size={20} color="var(--gold)" style={{ marginBottom: '8px' }} />
              <div style={{ fontWeight: 600, color: 'var(--ivory)', fontSize: '0.95rem' }}>Complimentary Shipping</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--mute)', marginTop: '4px' }}>
                <strong>100% Free Shipping</strong> on all cart orders above <strong>₹999</strong> across India.
              </p>
            </div>
          </div>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              1. Shipping Coverage & Domestic Regions
            </h2>
            <p>
              Keyaar Premium Spices ships to all serviceable residential, commercial, and rural pin codes across India, covering all 28 States and 8 Union Territories. Dispatches originate directly from our packing house at <strong>{s.contact_address}</strong>.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              2. Shipping Charges & Thresholds
            </h2>
            <div style={{ overflowX: 'auto', margin: '14px 0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)', background: 'rgba(14, 32, 21, 0.6)' }}>
                    <th style={{ padding: '12px 16px', color: 'var(--gold-light)' }}>Order Value Threshold</th>
                    <th style={{ padding: '12px 16px', color: 'var(--gold-light)' }}>Standard Insured Delivery</th>
                    <th style={{ padding: '12px 16px', color: 'var(--gold-light)' }}>Estimated Delivery Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '12px 16px' }}>Orders ₹999 and Above</td>
                    <td style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 600 }}>FREE (Complimentary)</td>
                    <td style={{ padding: '12px 16px' }}>3 – 6 Business Days</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '12px 16px' }}>Orders Below ₹999</td>
                    <td style={{ padding: '12px 16px', color: 'var(--ivory)' }}>Flat ₹90 (Subsidized Insured)</td>
                    <td style={{ padding: '12px 16px' }}>3 – 6 Business Days</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '12px 16px' }}>Cash on Delivery (COD)</td>
                    <td style={{ padding: '12px 16px', color: 'var(--ivory)' }}>Additional ₹50 Courier Handling</td>
                    <td style={{ padding: '12px 16px' }}>4 – 7 Business Days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              3. Courier Partners & Tracking Mechanism
            </h2>
            <p>
              We partner exclusively with Tier-1 express air and surface logistics networks, including <strong>Blue Dart Express, Delhivery, DTDC, and India Post Speed Post</strong>.
            </p>
            <p style={{ marginTop: '10px' }}>
              Once your consignment is nitrogen-sealed and handed over to the courier partner, an automated dispatch notification is sent to your registered email and mobile number containing your Air Waybill (AWB) / Tracking ID. You can also monitor real-time consignment milestones on our dedicated tracking page:
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link href="/track-order" className="btn btn-outline btn-sm">
                Open Consignment Milestone Tracker →
              </Link>
            </div>
          </section>

          <section style={{ background: 'rgba(14, 32, 21, 0.6)', border: '1px solid var(--line)', borderRadius: '16px', padding: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              4. Nitrogen-Flushed Protective Packaging Standards
            </h2>
            <p style={{ fontSize: '0.95rem' }}>
              Because volatile botanical essential oils (such as eucalyptol in cardamom, piperine in pepper, and eugenol in cloves) are sensitive to ambient oxygen and ultraviolet light, all Keyaar whole spices are packaged in:
            </p>
            <ul style={{ paddingLeft: '24px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.92rem' }}>
              <li>Triple-laminated aluminum barrier pouches flushed with food-grade pure nitrogen gas.</li>
              <li>Airtight resealable zip-lock closures with tamper-evident top tear notches.</li>
              <li>Rigid outer corrugated master cartons cushioned with recyclable shock-absorbing materials.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              5. Delivery Attempts & Non-Availability
            </h2>
            <p>
              Our courier partners will make up to <strong>three delivery attempts</strong> before returning a consignment to our origin estate. In the event of customer non-availability or incomplete address coordinates, the courier dispatch center will contact the recipient via the provided telephone number.
            </p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--gold-light)', marginBottom: '10px', fontFamily: 'var(--font-serif)' }}>
              6. Shipping Inquiries & Urgent Dispatch
            </h2>
            <p>
              For expedited bulk requests, festive gifting dispatch schedules, or delivery address amendments, please contact our logistics coordinator immediately at:
            </p>
            <div style={{ marginTop: '10px', color: 'var(--gold-light)' }}>
              <strong>Logistics Desk:</strong> <a href={`mailto:${s.contact_email}`} style={{ color: 'var(--gold)', textDecoration: 'underline' }}>{s.contact_email}</a> • WhatsApp: <strong>{s.contact_phone}</strong>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
