import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, Award, ShieldCheck, ArrowRight, ArrowLeft, MapPin } from 'lucide-react';

export const metadata = {
  title: 'About Keyaar | Single-Origin Whole Spices from Kerala',
  description: 'The story of Keyaar Premium Spices: heritage terroirs, hand-grading craft, and nitrogen-purged preservation.',
};

export default function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ivory)', padding: '120px 5vw 80px' }}>
      <div style={{ maxWidth: '980px', margin: '0 auto' }}>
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

        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 60px' }}>
          <span className="badge badge-gold" style={{ marginBottom: '14px' }}>
            <Sparkles size={12} /> The Terroir Story
          </span>
          <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', fontFamily: 'var(--font-serif)', lineHeight: 1.15, marginBottom: '20px' }}>
            The botanical soul of the <em>Western Ghats.</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '1.1rem', lineHeight: 1.7 }}>
            Keyaar Premium Spices was born out of a single obsession: to eliminate commercial blending and deliver whole spices exactly as nature intended — intensely aromatic, hand-graded, and hermetically sealed at the estate.
          </p>
        </div>

        {/* Story Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center', marginBottom: '70px' }}>
          <div>
            <span
              style={{
                fontFamily: 'var(--font-cond)',
                color: 'var(--gold-light)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                fontSize: '0.86rem',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Heritage Micro-Plantations
            </span>
            <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)', marginBottom: '16px' }}>
              Why Single-Origin Matters
            </h2>
            <p style={{ color: 'var(--ivory-muted)', lineHeight: 1.8, fontSize: '1rem', marginBottom: '14px' }}>
              Most commercial supermarket spices are anonymous blends from disparate auction lots that have spent months in humid warehouses, losing up to 70% of their volatile essential oils before reaching your pantry.
            </p>
            <p style={{ color: 'var(--ivory-muted)', lineHeight: 1.8, fontSize: '1rem' }}>
              At Keyaar, every cardamom pod, Tellicherry peppercorn, clove bud, and mace blade is traced directly to its specific micro-climate: the mist-shrouded elevations of <strong>Idukki (1,200m MSL)</strong>, the deep loam of <strong>Wayanad</strong>, and the fertile riverbanks of <strong>Chalakudy</strong>.
            </p>
          </div>

          <div
            style={{
              position: 'relative',
              height: '380px',
              borderRadius: '24px',
              overflow: 'hidden',
              border: '1px solid var(--line)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
            }}
          >
            <Image
              src="/images/spices/cardamom.jpg"
              alt="Keyaar Spices Harvest"
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              style={{ objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, transparent 40%, rgba(7, 19, 11, 0.85) 100%)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '24px',
              }}
            >
              <div style={{ color: 'var(--ivory)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold)' }}>
                  <MapPin size={14} /> High Ranges, Idukki, Kerala
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', marginTop: '2px' }}>
                  Hand-Picked at Peak Oil Maturity
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Core Pillars */}
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '60px', marginBottom: '70px' }}>
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 40px' }}>
            <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)' }}>
              The Three Pillars of Keyaar
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            <div className="card-luxury" style={{ padding: '28px' }}>
              <div className="btn-icon" style={{ width: '44px', height: '44px', marginBottom: '16px' }}>
                <Award size={20} color="var(--gold)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', marginBottom: '8px' }}>
                Stone-Sieved Caliper
              </h3>
              <p style={{ color: 'var(--mute)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Mechanically sorted and visually inspected by multigenerational graders. Only heavy, 8mm+ pods and dense Tellicherry Extra Bold berries make the cut.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '28px' }}>
              <div className="btn-icon" style={{ width: '44px', height: '44px', marginBottom: '16px' }}>
                <ShieldCheck size={20} color="var(--gold)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', marginBottom: '8px' }}>
                Nitrogen Protection
              </h3>
              <p style={{ color: 'var(--mute)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Packaged in food-grade nitrogen-flushed, 3-ply light-shielded foil to freeze volatile oil oxidation until the moment you break the seal.
              </p>
            </div>

            <div className="card-luxury" style={{ padding: '28px' }}>
              <div className="btn-icon" style={{ width: '44px', height: '44px', marginBottom: '16px' }}>
                <Sparkles size={20} color="var(--gold)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', marginBottom: '8px' }}>
                Estate Direct Trade
              </h3>
              <p style={{ color: 'var(--mute)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Dispatched straight from the plantation packing house to your doorstep across India. Zero intermediate handling, zero compromise.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div
          className="card-luxury"
          style={{
            padding: '48px 36px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(14, 32, 21, 0.9), rgba(24, 53, 35, 0.8))',
            border: '1px solid rgba(212, 175, 55, 0.3)',
          }}
        >
          <h2 style={{ fontSize: '2.1rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)', marginBottom: '12px' }}>
            Experience the True Taste of Kerala
          </h2>
          <p style={{ color: 'var(--mute)', fontSize: '1rem', maxWidth: '500px', margin: '0 auto 28px' }}>
            Choose your calibrated pack size from 50g to 1kg and taste the difference that single-origin grading makes.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link href="/shop" className="btn btn-primary btn-lg">
              Explore The Reserve Collection <ArrowRight size={18} />
            </Link>
            <Link href="/contact" className="btn btn-outline btn-lg">
              Contact Estate Concierge
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
