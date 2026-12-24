'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, ArrowLeft, Send, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { apiRequest, errorMessage } from '@/lib/api';
import { useCart } from '@/context/CartContext';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order & Terroir Inquiry',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const { settings } = useCart();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setIsSending(true);
    setSendError(null);
    try {
      await apiRequest('/contact', { method: 'POST', body: formData });
      setIsSubmitted(true);
    } catch (err) {
      setSendError(errorMessage(err, 'Could not send your message. Please email us directly.'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ivory)', padding: '120px 5vw 80px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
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
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 48px' }}>
          <span className="badge badge-gold" style={{ marginBottom: '14px' }}>
            <Sparkles size={12} /> Direct Estate Concierge
          </span>
          <h1 style={{ fontSize: 'clamp(2.3rem, 5vw, 3.4rem)', fontFamily: 'var(--font-serif)', lineHeight: 1.15, marginBottom: '16px' }}>
            Get in touch with <em>our plantation.</em>
          </h1>
          <p style={{ color: 'var(--mute)', fontSize: '1.02rem', lineHeight: 1.6 }}>
            Whether you have questions regarding batch certifications, custom pack calibrations, or orders, our master curators are at your service.
          </p>
        </div>

        {/* 2-Column Grid: Contact Information & Interactive Form */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', alignItems: 'flex-start' }}>
          {/* Left Column: Official Contact Card for Razorpay Compliance */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="card-luxury" style={{ padding: '36px 30px' }}>
              <h2 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', marginBottom: '20px' }}>
                Operational & Legal Coordinates
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', fontSize: '0.94rem' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="btn-icon" style={{ flexShrink: 0, width: '40px', height: '40px' }}>
                    <MapPin size={18} color="var(--gold)" />
                  </div>
                  <div>
                    <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '4px' }}>
                      Plantation Estate & Registered Office
                    </strong>
                    <div style={{ color: 'var(--ivory-muted)', lineHeight: 1.6 }}>
                      {settings.company_name}
                      <br />
                      {settings.contact_address}
                    </div>
                    {settings.contact_map_url && (
                      <a
                        href={settings.contact_map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-block', marginTop: '6px', color: 'var(--gold-light)', textDecoration: 'underline', fontSize: '0.9rem' }}
                      >
                        Open location in Google Maps
                      </a>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="btn-icon" style={{ flexShrink: 0, width: '40px', height: '40px' }}>
                    <Mail size={18} color="var(--gold)" />
                  </div>
                  <div>
                    <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '4px' }}>
                      Electronic Mail Inquiries
                    </strong>
                    <div style={{ color: 'var(--ivory-muted)' }}>
                      <a href={`mailto:${settings.contact_email}`} style={{ color: 'var(--gold-light)' }}>
                        {settings.contact_email}
                      </a>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="btn-icon" style={{ flexShrink: 0, width: '40px', height: '40px' }}>
                    <Phone size={18} color="var(--gold)" />
                  </div>
                  <div>
                    <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '4px' }}>
                      Telephone & WhatsApp Concierge
                    </strong>
                    <div style={{ color: 'var(--ivory-muted)' }}>
                      <a href={`tel:${settings.contact_phone.replace(/[^+\d]/g, '')}`} style={{ color: 'var(--ivory-muted)' }}>
                        {settings.contact_phone}
                      </a>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="btn-icon" style={{ flexShrink: 0, width: '40px', height: '40px' }}>
                    <Clock size={18} color="var(--gold)" />
                  </div>
                  <div>
                    <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '4px' }}>
                      Hours of Operation
                    </strong>
                    <div style={{ color: 'var(--ivory-muted)' }}>
                      Monday – Saturday: 9:00 AM to 6:00 PM IST<br />
                      Closed on Sundays & Gazetted Public Holidays
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance & Authenticity Seal */}
            <div
              style={{
                background: 'rgba(95, 124, 58, 0.15)',
                border: '1px solid rgba(95, 124, 58, 0.35)',
                borderRadius: '16px',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <ShieldCheck size={28} color="#c9dba9" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.86rem', color: '#d0dfb6', lineHeight: 1.5 }}>
                <strong>Certified Food Safety Standards</strong>
                <div>{settings.fssai_license ? `FSSAI Lic. No: ${settings.fssai_license}` : 'FSSAI registered food business.'}</div>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Message Form */}
          <div className="card-luxury" style={{ padding: '36px 32px' }}>
            <h2 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-serif)', color: 'var(--ivory)', marginBottom: '8px' }}>
              Send an Estate Dispatch Message
            </h2>
            <p style={{ color: 'var(--mute)', fontSize: '0.88rem', marginBottom: '24px' }}>
              We typically review and reply to all patron communications within 4 to 8 business hours.
            </p>

            {isSubmitted ? (
              <div
                style={{
                  background: 'rgba(34, 197, 94, 0.15)',
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  borderRadius: '16px',
                  padding: '36px 24px',
                  textAlign: 'center',
                }}
              >
                <CheckCircle2 size={42} color="#4ade80" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: '1.3rem', color: 'var(--ivory)', marginBottom: '8px' }}>
                  Thank you, {formData.name}
                </h3>
                <p style={{ color: 'var(--ivory-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  Your inquiry regarding <em>{formData.subject}</em> has been securely logged. Our concierge will contact you at <strong>{formData.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', subject: 'Order & Terroir Inquiry', message: '' });
                  }}
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: '20px' }}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', fontFamily: 'var(--font-cond)' }}>
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Raghavan Nair"
                    className="input-field"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', fontFamily: 'var(--font-cond)' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@domain.com"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', fontFamily: 'var(--font-cond)' }}>
                      Telephone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', fontFamily: 'var(--font-cond)' }}>
                    Inquiry Subject
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="input-field"
                  >
                    <option value="Order & Terroir Inquiry">Order Status & Tracking</option>
                    <option value="Bulk & Culinary Gifting">Bulk Plantation Consignment</option>
                    <option value="Quality & Batch Test Report">Volatile Oil & Quality Report</option>
                    <option value="Return or Replacement Request">Return or Replacement Request</option>
                    <option value="General Concierge Assistance">Other Inquiries</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', fontFamily: 'var(--font-cond)' }}>
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Provide details or your Order ID if referencing a purchase..."
                    className="input-field"
                  />
                </div>

                {sendError && <div style={{ color: '#ffcdd2', fontSize: '0.88rem' }}>{sendError}</div>}
                <button type="submit" disabled={isSending} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '6px' }}>
                  <Send size={16} /> Transmit Message to Concierge
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
