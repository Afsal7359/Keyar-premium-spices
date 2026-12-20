'use client';

import React from 'react';
import { Truck, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { shippingFeeFor } from '@/lib/shipping';

/** Courier / delivery choice. Renders nothing when shipping is free for everyone. */
export default function ShippingOptionsPicker({ compact = false }: { compact?: boolean }) {
  const { shippingOptions, selectedShipping, setShippingOptionId, subtotal } = useCart();
  if (shippingOptions.length === 0) return null;

  return (
    <div role="radiogroup" aria-label="Delivery method" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {shippingOptions.map((option) => {
        const selected = selectedShipping?.id === option.id;
        const fee = shippingFeeFor(option, subtotal);
        const remaining = option.free_above > 0 ? option.free_above - subtotal : 0;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            data-shipping-option={option.id}
            onClick={() => setShippingOptionId(option.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              width: '100%',
              textAlign: 'left',
              padding: compact ? '12px 14px' : '16px 18px',
              borderRadius: '14px',
              cursor: 'pointer',
              border: selected ? '1px solid var(--gold)' : '1px solid var(--line)',
              background: selected ? 'rgba(212, 175, 55, 0.1)' : 'rgba(7, 19, 11, 0.5)',
              color: 'var(--ivory)',
              transition: 'all 0.15s ease',
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                flexShrink: 0,
                border: selected ? '6px solid var(--gold)' : '2px solid var(--line-strong, #3b5a45)',
              }}
            />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <Truck size={15} color="var(--gold-light)" /> {option.name}
              </span>
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--mute)', marginTop: '2px' }}>
                {option.eta}
                {option.eta && remaining > 0 ? ' · ' : ''}
                {remaining > 0 && `Free above ₹${option.free_above}`}
              </span>
            </span>
            <span style={{ fontWeight: 600, color: fee === 0 ? '#a5d6a7' : 'var(--ivory)', whiteSpace: 'nowrap' }}>
              {fee === 0 ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Check size={14} /> FREE
                </span>
              ) : (
                `₹${fee}`
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
